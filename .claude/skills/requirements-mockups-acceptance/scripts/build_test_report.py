"""Build the test-results report (Markdown and .docx) from a Playwright run.

Usage:
    python build_test_report.py <playwright-results.json> <test-cases.json> <out-dir> [title]

Inputs:
  playwright-results.json  Output of Playwright's JSON reporter
                           (PLAYWRIGHT_JSON_OUTPUT_NAME=... npx playwright test --reporter=json).
  test-cases.json          The test cases written by the test-designer agent.

Matching: a Playwright test is linked to a test case when its title contains
the test case ID (for example "TC-F-001-01 returning user signs in").

Expected vs actual:
  - Expected comes from test-cases.json.
  - Actual comes from an annotation with type "actual" that the spec adds with
    test.info().annotations.push({ type: "actual", description: "..." }).
    If there is none, a passing test reports that the outcome matched, and a
    failing test reports the first error message Playwright recorded.

Outputs in <out-dir>:
  test-results.md, test-results.docx, plus any screenshots they reference.

Requires: python-docx (pip install python-docx). Uses build_docx.py from this folder.
"""

import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_docx import convert  # noqa: E402

# Test case IDs carry the area prefix, for example AUTH-TC-F-001-01.
TC_PATTERN = re.compile(r"[A-Z][A-Z0-9]*-TC-[FU]-\d{3}-\d{2}")
ANSI = re.compile(r"\x1b\[[0-9;]*m")
STATUS_LABEL = {
    "expected": "PASS",
    "unexpected": "FAIL",
    "flaky": "FLAKY",
    "skipped": "SKIPPED",
}


def clean(text, limit=None):
    """Flatten text for a table cell: no ANSI codes, no pipes, one line."""
    text = ANSI.sub("", text or "")
    text = " ".join(text.split()).replace("|", "/")
    if limit and len(text) > limit:
        text = text[: limit - 3] + "..."
    return text


def walk(suite, inherited_file=None):
    """Yield (spec_title, test_dict, file) for every test in a suite tree."""
    file_name = suite.get("file") or inherited_file
    for spec in suite.get("specs", []):
        for test in spec.get("tests", []):
            yield spec.get("title", ""), test, spec.get("file") or file_name
    for child in suite.get("suites", []):
        yield from walk(child, file_name)


def last_result(test):
    results = test.get("results") or []
    return results[-1] if results else {}


def actual_from(test, result):
    for source in (result.get("annotations", []), test.get("annotations", [])):
        for note in source:
            if note.get("type") == "actual" and note.get("description"):
                return clean(note["description"])
    return None


def screenshot_from(result, base_dir):
    for attachment in result.get("attachments", []):
        if attachment.get("contentType", "").startswith("image/") or \
                attachment.get("name") == "screenshot":
            path = attachment.get("path")
            if not path:
                continue
            candidates = [path, os.path.join(base_dir, path)]
            for candidate in candidates:
                if os.path.isfile(candidate):
                    return candidate
    return None


def collect(results_path):
    with open(results_path, encoding="utf-8") as fh:
        data = json.load(fh)
    base_dir = os.path.dirname(os.path.abspath(results_path))
    runs = {}
    unmapped = []
    for suite in data.get("suites", []):
        for spec_title, test, _file in walk(suite):
            title = f"{spec_title} {test.get('title', '')}"
            match = TC_PATTERN.search(title)
            result = last_result(test)
            status = STATUS_LABEL.get(test.get("status", ""), "UNKNOWN")
            error = ""
            if result.get("errors"):
                error = result["errors"][0].get("message", "")
            entry = {
                "status": status,
                "duration_ms": result.get("duration", 0),
                "actual": actual_from(test, result),
                "error": clean(error),
                "screenshot": screenshot_from(result, base_dir),
                "title": title.strip(),
            }
            if match:
                runs[match.group(0)] = entry
            else:
                unmapped.append(entry)
    return runs, unmapped


def build_markdown(cases, runs, unmapped, title):
    counts = {"PASS": 0, "FAIL": 0, "FLAKY": 0, "SKIPPED": 0, "NOT RUN": 0}
    for case in cases:
        run = runs.get(case["id"])
        label = run["status"] if run else "NOT RUN"
        counts[label] = counts.get(label, 0) + 1

    lines = [f"# {title} – Test Results", "", "## Summary", "",
             "| Result | Count |", "|---|---|"]
    for label in ("PASS", "FAIL", "FLAKY", "SKIPPED", "NOT RUN"):
        lines.append(f"| {label} | {counts.get(label, 0)} |")
    lines += ["", f"Total test cases: {len(cases)}", ""]

    lines += ["## Results by test case", "",
              "| Test case | AC | Result | Expected result | Actual result | Duration |",
              "|---|---|---|---|---|---|"]
    for case in cases:
        run = runs.get(case["id"])
        if run:
            actual = run["actual"] or (
                "Outcome matched expected result." if run["status"] == "PASS"
                else clean(run["error"], 300))
            result_label = run["status"]
            duration = f"{run['duration_ms'] / 1000:.1f}s"
        else:
            actual = "Test was not executed."
            result_label = "NOT RUN"
            duration = "-"
        lines.append(
            f"| {case['id']} | {case.get('ac', '')} | {result_label} | "
            f"{clean(case.get('expected', ''))} | {clean(actual)} | {duration} |")
    lines.append("")

    failures = [c for c in cases if runs.get(c["id"], {}).get("status") in
                ("FAIL", "FLAKY")]
    if failures:
        lines += ["## Failures and evidence", ""]
        for case in failures:
            run = runs[case["id"]]
            lines += [f"### {case['id']} – {case.get('title', '')}", "",
                      f"**Result:** {run['status']}", "",
                      f"**Expected:** {case.get('expected', '')}", "",
                      f"**Actual:** {run['actual'] or clean(run['error'], 800)}", ""]
            if run["error"]:
                lines += ["Error detail:", "", "```text",
                          run["error"][:1500], "```", ""]
            if run["screenshot"]:
                lines += [f"![Screenshot for {case['id']}]({run['screenshot']})", ""]

    if unmapped:
        lines += ["## Tests without a test case ID", ""]
        for entry in unmapped:
            lines.append(f"- {entry['title']} – {entry['status']}")
        lines.append("")
    return "\n".join(lines)


def main():
    if len(sys.argv) < 4:
        print(__doc__)
        sys.exit(1)
    results_path, cases_path, out_dir = sys.argv[1], sys.argv[2], sys.argv[3]
    title = sys.argv[4] if len(sys.argv) > 4 else "Feature"
    with open(cases_path, encoding="utf-8") as fh:
        cases = json.load(fh)
    runs, unmapped = collect(results_path)

    os.makedirs(out_dir, exist_ok=True)
    md_path = os.path.join(out_dir, "test-results.md")
    docx_path = os.path.join(out_dir, "test-results.docx")
    # Copy screenshots next to the Markdown so relative links keep working.
    for run in runs.values():
        if run["screenshot"]:
            shot_dir = os.path.join(out_dir, "screenshots")
            os.makedirs(shot_dir, exist_ok=True)
            target = os.path.join(shot_dir, os.path.basename(run["screenshot"]))
            if os.path.abspath(run["screenshot"]) != os.path.abspath(target):
                with open(run["screenshot"], "rb") as src, \
                        open(target, "wb") as dst:
                    dst.write(src.read())
            # Forward slash so the link also works on other systems.
            run["screenshot"] = "screenshots/" + os.path.basename(run["screenshot"])
    markdown = build_markdown(cases, runs, unmapped, title)
    with open(md_path, "w", encoding="utf-8") as fh:
        fh.write(markdown)
    convert(md_path, docx_path)
    print(f"wrote {md_path} and {docx_path}")


if __name__ == "__main__":
    main()
