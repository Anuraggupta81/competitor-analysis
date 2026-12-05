import assert from "node:assert/strict";
import { test } from "node:test";
import { buildCsvReport, buildPdfReport, reportCompetitorCount, type ComparisonReportData } from "./comparison-report";

function fixture(competitorCount: number): ComparisonReportData {
  const productNames = ["Acme", ...Array.from({ length: competitorCount }, (_, index) => `Rival ${index + 1}`)];
  return {
    id: 71,
    status: "done",
    inputValue: "https://acme.example",
    createdAt: new Date("2026-06-01T12:00:00.000Z"),
    processedAt: new Date("2026-06-01T12:05:00.000Z"),
    competitorCountUsed: competitorCount,
    summary: "Acme leads with workflow depth; confirm vendor pricing before purchase.",
    competitors: {
      subject: { name: "Acme", officialUrl: "https://acme.example" },
      competitors: productNames.slice(1).map((name, index) => ({
        name,
        officialUrl: `https://rival-${index + 1}.example`,
      })),
    },
    comparison: {
      products: productNames.map((name, index) => ({
        product: { name, officialUrl: `https://${name.toLowerCase().replace(" ", "-")}.example` },
        sourceUrls: index === 2 ? [] : [
          `https://${name.toLowerCase().replace(" ", "-")}.example/pricing`,
          `https://${name.toLowerCase().replace(" ", "-")}.example/features`,
        ],
        evidenceStatus: (["verified", "incomplete", "unverified"] as const)[index % 3],
        pricingTiers: [{ name: "Team", price: `$${index + 1}/month`, description: "Per user" }],
        hasFreePlan: index === 0,
        hasFreeTrial: false,
        keyFeatures: ["Shared workflows", "Audit history"],
        marketPosition: `${name} serves growing teams.`,
        toneOfVoice: "Direct and practical.",
        currentOffers: ["Annual discount"],
      })),
      featureMatrix: {
        productNames,
        features: [
          { name: "Workflow automation", coverage: productNames.map((_, index) => index !== 1) },
          { name: "Audit history", coverage: productNames.map(() => true) },
        ],
      },
      executiveSummary: "Acme has a deeper workflow set.",
      typicalPriceRange: "$1 to $5 per month",
    },
    swot: {
      competitors: productNames.slice(1).map((name, index) => ({
        productName: name,
        officialUrl: `https://rival-${index + 1}.example`,
        relativeToSubject: {
          strengths: [`${name} has simpler onboarding.`],
          weaknesses: ["Limited workflow depth."],
          opportunities: ["Expand audit controls."],
          threats: ["Acme already has a strong lead."],
        },
      })),
      overall: {
        strengths: ["Consistent workflow coverage."],
        weaknesses: ["Pricing details require verification."],
        opportunities: ["Improve cross-team reporting."],
        threats: ["Competitors can undercut pricing."],
      },
    },
  };
}

test("CSV report includes summary, comparison table, feature matrix, and all SWOT sections", () => {
  const csv = buildCsvReport(fixture(2));
  for (const expected of [
    "Executive summary",
    "Acme leads with workflow depth",
    "Comparison table",
    "Rival 2",
    "Feature matrix",
    "Workflow automation",
    "SWOT",
    "Overall comparison",
    "Consistent workflow coverage.",
    "Acme already has a strong lead.",
  ]) assert.ok(csv.includes(expected), `CSV report should include ${expected}`);
});

test("CSV and PDF reports keep each evidence URL with its vendor", () => {
  const report = fixture(2);
  const csv = buildCsvReport(report);
  const pdf = buildPdfReport(report).toString("ascii");

  for (const [index, product] of report.comparison!.products.entries()) {
    const productName = product.product.name;
    const urls = product.sourceUrls ?? [];
    const csvRow = csv.split("\r\n").find((line) => line.startsWith(`"${productName}"`));
    assert.ok(csvRow, `CSV should contain a row for ${productName}`);
    for (const url of urls) assert.ok(csvRow.includes(url), `${productName}'s CSV row should include ${url}`);

    const vendorPosition = pdf.indexOf(`${productName} - ${product.product.officialUrl}`);
    const nextVendorPosition = report.comparison!.products[index + 1]
      ? pdf.indexOf(`${report.comparison!.products[index + 1]!.product.name} - ${report.comparison!.products[index + 1]!.product.officialUrl}`)
      : pdf.indexOf("FEATURE MATRIX");
    assert.notEqual(vendorPosition, -1, `PDF should contain ${productName}`);
    for (const url of urls) {
      const sourcePosition = pdf.indexOf(`Evidence source: ${url}`);
      assert.ok(sourcePosition > vendorPosition && sourcePosition < nextVendorPosition,
        `${url} should remain in ${productName}'s PDF section`);
    }
  }
});

test("CSV and PDF reports keep readable evidence statuses with each vendor", () => {
  const report = fixture(2);
  const csv = buildCsvReport(report);
  const pdf = buildPdfReport(report).toString("ascii");
  const expectedStatuses = [
    ["Acme", "Complete: verified"],
    ["Rival 1", "Partial: incomplete"],
    ["Rival 2", "No readable evidence: unverified"],
  ];

  for (const [index, [productName, status]] of expectedStatuses.entries()) {
    const product = report.comparison!.products[index]!;
    const csvRow = csv.split("\r\n").find((line) => line.startsWith(`"${productName}"`));
    assert.ok(csvRow, `CSV should contain a row for ${productName}`);
    assert.ok(csvRow.includes(status!), `${productName}'s CSV row should include its evidence status`);

    const vendorPosition = pdf.indexOf(`${productName} - ${product.product.officialUrl}`);
    const nextVendor = report.comparison!.products[index + 1];
    const nextVendorPosition = nextVendor
      ? pdf.indexOf(`${nextVendor.product.name} - ${nextVendor.product.officialUrl}`)
      : pdf.indexOf("FEATURE MATRIX");
    const statusPosition = pdf.indexOf(`Evidence status: ${status}`, vendorPosition);
    assert.ok(statusPosition > vendorPosition && statusPosition < nextVendorPosition,
      `${productName}'s PDF section should include its evidence status`);
  }

  assert.ok(csv.includes('"Evidence status"'));
  assert.ok(csv.includes('"Evidence source URLs","Evidence status"'));
  assert.ok(pdf.includes("Evidence sources: None saved"));
});

test("reports identify an evidence status that was not recorded", () => {
  const report = fixture(1);
  delete report.comparison!.products[0]!.evidenceStatus;
  const csv = buildCsvReport(report);
  const pdf = buildPdfReport(report).toString("ascii");
  assert.ok(csv.split("\r\n").find((line) => line.startsWith('"Acme"'))?.includes("Not recorded"));
  assert.ok(pdf.includes("Evidence status: Not recorded"));
});

test("CSV and PDF reports keep claim citations beside the findings they support", () => {
  const report = fixture(1);
  const product = report.comparison!.products[0]!;
  const pricingUrl = `${product.product.officialUrl}/pricing`;
  const featureUrl = `${product.product.officialUrl}/features`;
  product.pricingTiers[0]!.sourceUrls = [pricingUrl];
  product.keyFeatures[0] = { text: "Shared workflows", sourceUrls: [featureUrl] };
  product.marketPosition = { text: "Acme serves growing teams.", sourceUrls: [featureUrl] };
  report.comparison!.featureMatrix.features[0]!.sourceUrls = [[featureUrl], []];

  const csv = buildCsvReport(report);
  const pdf = buildPdfReport(report).toString("ascii");
  assert.ok(csv.includes(`Shared workflows [Sources: ${featureUrl}]`));
  assert.ok(csv.includes(`Team: $1/month (Per user) [Sources: ${pricingUrl}]`));
  assert.ok(csv.includes(`Yes [Sources: ${featureUrl}]`));
  assert.ok(pdf.includes(`Shared workflows [Sources: ${featureUrl}]`));
  assert.ok(pdf.includes(`Team: $1/month [Sources: ${pricingUrl}]`));
});

test("executive summary exports label each source by vendor and leave unsupported claims uncited", () => {
  const report = fixture(1);
  const subjectUrl = "https://acme.example/features";
  const rivalUrl = "https://rival-1.example/pricing";
  report.comparison!.executiveSummaryClaims = [
    {
      text: "Acme has broader workflow coverage.",
      sources: [
        { productUrl: "https://acme.example", sourceUrls: [subjectUrl] },
        { productUrl: "https://rival-1.example", sourceUrls: [rivalUrl] },
      ],
    },
    { text: "The vendors' support response times were not stated.", sources: [] },
  ];
  report.comparison!.sourcePageTitles = {
    [subjectUrl]: "Workflow features",
  };

  const csv = buildCsvReport(report);
  const summaryCsv = csv.slice(csv.indexOf('"Executive summary"'), csv.indexOf('"Comparison table"'));
  const pdf = buildPdfReport(report).toString("ascii");
  const summaryPdf = pdf.slice(pdf.indexOf("EXECUTIVE SUMMARY"), pdf.indexOf("COMPARISON TABLE"));

  assert.ok(summaryCsv.includes('"Claim","Supporting vendor","Source page title","Source URL"'));
  assert.ok(summaryCsv.includes('"Acme has broader workflow coverage.","Acme","Workflow features","https://acme.example/features"'));
  assert.ok(summaryCsv.includes('"Acme has broader workflow coverage.","Rival 1","https://rival-1.example/pricing","https://rival-1.example/pricing"'));
  assert.ok(summaryCsv.includes('"The vendors\' support response times were not stated.","","",""'));
  assert.ok(summaryPdf.includes("Source: Acme - Workflow features - https://acme.example/features"));
  assert.ok(summaryPdf.includes("Source: Rival 1 - https://rival-1.example/pricing"));
  assert.ok(summaryPdf.includes("Claim: The vendors\' support response times were not stated."));
  assert.ok(!summaryPdf.includes("Source: The vendors"));
});

test("CSV and PDF reports use the comparison's actual competitor count", () => {
  for (const count of [1, 4]) {
    const report = fixture(count);
    assert.equal(reportCompetitorCount(report), count);
    assert.ok(buildCsvReport(report).includes(`"Competitors","${count}"`));
    assert.ok(buildPdfReport(report).toString("ascii").includes(`${count} competitors`));
  }
});

test("CSV report neutralizes spreadsheet formulas in report text", () => {
  const report = fixture(1);
  report.summary = "=HYPERLINK(\"https://example.invalid\",\"Open\")";
  const csv = buildCsvReport(report);
  assert.ok(csv.includes(`"'=HYPERLINK(""https://example.invalid"",""Open"")"`));
});

test("PDF report contains readable comparison, matrix, and SWOT content", () => {
  const pdf = buildPdfReport(fixture(2)).toString("ascii");
  assert.ok(pdf.startsWith("%PDF-1.4"));
  for (const expected of [
    "EXECUTIVE SUMMARY",
    "Acme leads with workflow depth",
    "COMPARISON TABLE",
    "FEATURE MATRIX",
    "Workflow automation",
    "SWOT ANALYSIS",
    "Rival 1 relative to the subject",
    "OVERALL COMPARISON",
    "Consistent workflow coverage.",
  ]) assert.ok(pdf.includes(expected), `PDF report should include ${expected}`);
  assert.ok(pdf.endsWith("%%EOF"));
});
