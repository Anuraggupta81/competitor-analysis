"""Convert a Markdown spec document into a shareable .docx file.

Usage:
    python build_docx.py <input.md> [output.docx]

Supported Markdown: headings (#..######), paragraphs, bullet and numbered
lists, pipe tables, fenced code blocks, **bold** and `code` inline.

Mermaid blocks (```mermaid):
  - If the `mmdc` command (Mermaid CLI) is on PATH, the diagram is rendered
    to PNG and embedded as an image.
  - Otherwise the Mermaid source is included in a labelled code block, so
    the Word file still carries the full diagram definition. Nothing is
    installed by this script.

Requires: python-docx (pip install python-docx).
"""

import os
import re
import shutil
import subprocess
import sys
import tempfile

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor

INLINE = re.compile(r"(\*\*[^*]+\*\*|`[^`]+`)")


def add_inline(paragraph, text):
    """Add text to a paragraph, honouring **bold** and `code`."""
    for part in INLINE.split(text):
        if not part:
            continue
        if part.startswith("**") and part.endswith("**"):
            run = paragraph.add_run(part[2:-2])
            run.bold = True
        elif part.startswith("`") and part.endswith("`"):
            run = paragraph.add_run(part[1:-1])
            run.font.name = "Consolas"
            run.font.size = Pt(9)
        else:
            paragraph.add_run(part)


def shade(cell, hex_color):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), hex_color)
    tc_pr.append(shd)


def add_table(doc, rows):
    header = [c.strip() for c in rows[0].strip().strip("|").split("|")]
    body = []
    for line in rows[2:]:
        body.append([c.strip() for c in line.strip().strip("|").split("|")])
    table = doc.add_table(rows=1, cols=len(header))
    table.style = "Table Grid"
    for i, text in enumerate(header):
        cell = table.rows[0].cells[i]
        cell.text = ""
        add_inline(cell.paragraphs[0], text)
        for run in cell.paragraphs[0].runs:
            run.bold = True
        shade(cell, "D9E2F3")
    for row in body:
        cells = table.add_row().cells
        for i in range(len(header)):
            cells[i].text = ""
            add_inline(cells[i].paragraphs[0], row[i] if i < len(row) else "")
    doc.add_paragraph()


def add_code(doc, code, label=None):
    if label:
        p = doc.add_paragraph()
        r = p.add_run(label)
        r.italic = True
        r.font.size = Pt(9)
    p = doc.add_paragraph()
    run = p.add_run(code.rstrip("\n"))
    run.font.name = "Consolas"
    run.font.size = Pt(8.5)
    run.font.color.rgb = RGBColor(0x26, 0x26, 0x26)


def add_mermaid(doc, source, index, out_dir):
    renderer = shutil.which("mmdc")
    if renderer:
        src_path = os.path.join(out_dir, f"_diagram_{index}.mmd")
        png_path = os.path.join(out_dir, f"_diagram_{index}.png")
        with open(src_path, "w", encoding="utf-8") as fh:
            fh.write(source)
        try:
            subprocess.run([renderer, "-i", src_path, "-o", png_path],
                           check=True, capture_output=True, timeout=120)
            doc.add_picture(png_path, width=Inches(6.2))
            doc.paragraphs[-1].alignment = WD_ALIGN_PARAGRAPH.CENTER
            return
        except (subprocess.SubprocessError, OSError) as exc:
            print(f"warning: diagram {index} not rendered ({exc}); using source",
                  file=sys.stderr)
    add_code(doc, source, label=f"Diagram {index} (Mermaid source; "
                                 "render with any Mermaid viewer)")


def convert(md_path, docx_path):
    with open(md_path, encoding="utf-8") as fh:
        lines = fh.read().splitlines()

    doc = Document()
    style = doc.styles["Normal"]
    style.font.name = "Calibri"
    style.font.size = Pt(10.5)

    out_dir = tempfile.mkdtemp(prefix="docx_")
    diagram_no = 0
    i = 0
    while i < len(lines):
        line = lines[i]
        stripped = line.strip()

        if stripped.startswith("```"):
            lang = stripped[3:].strip().lower()
            block = []
            i += 1
            while i < len(lines) and not lines[i].strip().startswith("```"):
                block.append(lines[i])
                i += 1
            i += 1
            code = "\n".join(block)
            if lang == "mermaid":
                diagram_no += 1
                add_mermaid(doc, code, diagram_no, out_dir)
            else:
                add_code(doc, code)
            continue

        if stripped.startswith("|") and i + 1 < len(lines) and \
                re.match(r"^\s*\|?\s*:?-{2,}", lines[i + 1]):
            rows = []
            while i < len(lines) and lines[i].strip().startswith("|"):
                rows.append(lines[i])
                i += 1
            add_table(doc, rows)
            continue

        image = re.match(r"^!\[([^\]]*)\]\(([^)]+)\)$", stripped)
        if image:
            img_path = os.path.join(os.path.dirname(os.path.abspath(md_path)),
                                    image.group(2))
            if os.path.isfile(img_path):
                doc.add_picture(img_path, width=Inches(5.5))
                doc.paragraphs[-1].alignment = WD_ALIGN_PARAGRAPH.CENTER
                if image.group(1):
                    cap = doc.add_paragraph()
                    cap_run = cap.add_run(image.group(1))
                    cap_run.italic = True
                    cap_run.font.size = Pt(9)
                    cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
            else:
                add_code(doc, f"[missing image: {image.group(2)}]")
            i += 1
            continue

        heading = re.match(r"^(#{1,6})\s+(.*)$", stripped)
        if heading:
            level = len(heading.group(1))
            doc.add_heading(heading.group(2).strip(), level=min(level, 9))
            i += 1
            continue

        bullet = re.match(r"^(\s*)[-*]\s+(.*)$", line)
        if bullet:
            p = doc.add_paragraph(style="List Bullet")
            add_inline(p, bullet.group(2))
            i += 1
            continue

        numbered = re.match(r"^(\s*)\d+[.)]\s+(.*)$", line)
        if numbered:
            p = doc.add_paragraph(style="List Number")
            add_inline(p, numbered.group(2))
            i += 1
            continue

        if not stripped:
            i += 1
            continue

        p = doc.add_paragraph()
        add_inline(p, stripped)
        i += 1

    doc.save(docx_path)
    shutil.rmtree(out_dir, ignore_errors=True)
    return diagram_no


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)
    md_path = sys.argv[1]
    docx_path = sys.argv[2] if len(sys.argv) > 2 else \
        os.path.splitext(md_path)[0] + ".docx"
    count = convert(md_path, docx_path)
    print(f"wrote {docx_path} ({count} diagram(s))")


if __name__ == "__main__":
    main()
