export type ReportSwotBlock = {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
};

type ReportClaim = string | { text: string; sourceUrls?: string[] };

export type ComparisonReportData = {
  id: number;
  status: string;
  inputValue: string;
  createdAt: Date;
  processedAt: Date | null;
  competitorCountUsed: number | null;
  summary: string | null;
  competitors: {
    subject?: { name: string; officialUrl: string };
    competitors?: { name: string; officialUrl: string }[];
  } | null;
  comparison: {
    products: {
      product: { name: string; officialUrl: string };
      sourceUrls?: string[];
      evidenceStatus?: "verified" | "incomplete" | "unverified";
      pricingTiers: { name: string; price: string; description: string; sourceUrls?: string[] }[];
      hasFreePlan: boolean;
      freePlanSourceUrls?: string[];
      hasFreeTrial: boolean;
      freeTrialSourceUrls?: string[];
      keyFeatures: ReportClaim[];
      marketPosition: ReportClaim;
      toneOfVoice: ReportClaim;
      currentOffers: ReportClaim[];
    }[];
    featureMatrix: { productNames: string[]; features: { name: string; coverage: boolean[]; sourceUrls?: string[][] }[] };
    executiveSummary: string;
    executiveSummaryClaims?: {
      text: string;
      sources: { productUrl: string; sourceUrls: string[] }[];
    }[];
    sourcePageTitles?: Record<string, string>;
    typicalPriceRange: string;
  } | null;
  swot: {
    competitors: {
      productName: string;
      officialUrl: string;
      relativeToSubject: ReportSwotBlock;
    }[];
    overall: ReportSwotBlock;
  } | null;
};

const categoryNames = [
  ["strengths", "Strengths"],
  ["weaknesses", "Weaknesses"],
  ["opportunities", "Opportunities"],
  ["threats", "Threats"],
] as const;

export function reportCompetitorCount(report: ComparisonReportData): number {
  return report.competitorCountUsed
    ?? report.competitors?.competitors?.length
    ?? Math.max(0, (report.comparison?.featureMatrix.productNames.length ?? 1) - 1);
}

function summaryFor(report: ComparisonReportData): string {
  return report.summary || report.comparison?.executiveSummary || "No executive summary is available.";
}

function summarySourceTitle(report: ComparisonReportData, url: string): string {
  const title = report.comparison?.sourcePageTitles?.[url]?.trim();
  return title || url;
}

function summarySourceCitation(report: ComparisonReportData, vendor: string, url: string): string {
  const title = summarySourceTitle(report, url);
  return title === url ? `${vendor} — ${url}` : `${vendor} — ${title} — ${url}`;
}

function summaryClaimSources(report: ComparisonReportData, claimIndex: number): string[] {
  const claim = report.comparison?.executiveSummaryClaims?.[claimIndex];
  if (!claim) return [];
  return claim.sources.flatMap((source) => {
    const vendor = report.comparison?.products.find(
      (product) => product.product.officialUrl === source.productUrl,
    )?.product.name ?? source.productUrl;
    return source.sourceUrls.map((url) => summarySourceCitation(report, vendor, url));
  });
}

function summaryCsvRows(report: ComparisonReportData, row: (...values: unknown[]) => void): void {
  const claims = report.comparison?.executiveSummaryClaims ?? [];
  row("Executive summary");
  if (!claims.length) {
    row(summaryFor(report));
    return;
  }

  row("Claim", "Supporting vendor", "Source page title", "Source URL");
  claims.forEach((claim, index) => {
    const sources = report.comparison?.executiveSummaryClaims?.[index]?.sources ?? [];
    const rows = sources.flatMap((source) => {
      const vendor = report.comparison?.products.find(
        (product) => product.product.officialUrl === source.productUrl,
      )?.product.name ?? source.productUrl;
      return source.sourceUrls.map((url) => [claim.text, vendor, summarySourceTitle(report, url), url]);
    });
    if (rows.length) rows.forEach((values) => row(...values));
    else row(claim.text, "", "", "");
  });
}

function claimText(claim: ReportClaim): string {
  return typeof claim === "string" ? claim : claim.text;
}

function claimSources(claim: ReportClaim): string[] {
  return typeof claim === "string" ? [] : claim.sourceUrls ?? [];
}

function evidenceStatusText(status: "verified" | "incomplete" | "unverified" | undefined): string {
  switch (status) {
    case "verified": return "Complete: verified";
    case "incomplete": return "Partial: incomplete";
    case "unverified": return "No readable evidence: unverified";
    default: return "Not recorded";
  }
}

function claimWithSources(claim: ReportClaim): string {
  const text = claimText(claim);
  const urls = claimSources(claim);
  return urls.length ? `${text} [Sources: ${urls.join(", ")}]` : text;
}

function csvCell(value: unknown): string {
  const raw = String(value ?? "");
  const text = /^[\s]*[=+\-@]/.test(raw) ? `'${raw}` : raw;
  return `"${text.replaceAll('"', '""')}"`;
}

export function buildCsvReport(report: ComparisonReportData): string {
  const rows: string[][] = [];
  const row = (...values: unknown[]) => rows.push(values.map((value) => String(value ?? "")));
  const comparison = report.comparison;

  row("Report", "Competitor Lens comparison");
  row("Comparison ID", report.id);
  row("Competitors", reportCompetitorCount(report));
  row("Products reviewed", comparison?.products.length ?? 0);
  row("Created", report.createdAt.toISOString());
  row("Processed", report.processedAt?.toISOString() ?? "");
  row();
  summaryCsvRows(report, row);
  row();
  row("Comparison table");
  row("Product", "Official URL", "Pricing", "Key features", "Market position", "Tone", "Current offers", "Free option", "Evidence source URLs", "Evidence status");
  for (const product of comparison?.products ?? []) {
    const pricing = product.pricingTiers.map((tier) =>
      `${tier.name}: ${tier.price} (${tier.description})${tier.sourceUrls?.length ? ` [Sources: ${tier.sourceUrls.join(", ")}]` : ""}`).join(" | ");
    row(
      product.product.name,
      product.product.officialUrl,
      pricing || "Not found",
      product.keyFeatures.map(claimWithSources).join(" | "),
      claimWithSources(product.marketPosition),
      claimWithSources(product.toneOfVoice),
      product.currentOffers.map(claimWithSources).join(" | ") || "None identified",
      product.hasFreePlan ? "Free plan" : product.hasFreeTrial ? "Free trial" : "No free option identified",
      [...new Set([
        ...(product.sourceUrls ?? []),
        ...(product.freePlanSourceUrls ?? []),
        ...(product.freeTrialSourceUrls ?? []),
      ])].join(" | "),
      evidenceStatusText(product.evidenceStatus),
    );
  }
  row();
  row("Feature matrix");
  row("Feature", ...(comparison?.featureMatrix.productNames ?? []));
  for (const feature of comparison?.featureMatrix.features ?? []) {
    row(feature.name, ...feature.coverage.map((covered, index) => {
      const sources = feature.sourceUrls?.[index] ?? [];
      return covered ? `Yes${sources.length ? ` [Sources: ${sources.join(", ")}]` : ""}` : "No";
    }));
  }
  row();
  row("SWOT");
  for (const entry of report.swot?.competitors ?? []) {
    row("Competitor relative to subject", entry.productName, entry.officialUrl);
    for (const [key, label] of categoryNames) {
      for (const finding of entry.relativeToSubject[key]) row(label, entry.productName, finding);
    }
  }
  row("Overall comparison");
  for (const [key, label] of categoryNames) {
    for (const finding of report.swot?.overall[key] ?? []) row(label, "Overall comparison", finding);
  }

  return `${rows.map((values) => values.map(csvCell).join(",")).join("\r\n")}\r\n`;
}

function reportLines(report: ComparisonReportData): string[] {
  const lines = [
    "COMPETITOR LENS — COMPARISON REPORT",
    `Comparison #${report.id}`,
    `${reportCompetitorCount(report)} competitors · ${report.comparison?.products.length ?? 0} products reviewed`,
    `Created ${report.createdAt.toISOString().slice(0, 10)} · Processed ${report.processedAt?.toISOString().slice(0, 10) ?? "date unavailable"}`,
    "",
    "EXECUTIVE SUMMARY",
  ];
  const summaryClaims = report.comparison?.executiveSummaryClaims ?? [];
  if (summaryClaims.length) {
    summaryClaims.forEach((claim, index) => {
      lines.push(`Claim: ${claim.text}`);
      for (const source of summaryClaimSources(report, index)) lines.push(`  Source: ${source}`);
    });
  } else {
    lines.push(summaryFor(report));
  }
  lines.push("", "COMPARISON TABLE");
  for (const product of report.comparison?.products ?? []) {
    lines.push(
      `${product.product.name} — ${product.product.officialUrl}`,
      `Pricing: ${product.pricingTiers.map((tier) => `${tier.name}: ${tier.price}${tier.sourceUrls?.length ? ` [Sources: ${tier.sourceUrls.join(", ")}]` : ""}`).join("; ") || "Not found"}`,
      `Key features: ${product.keyFeatures.map(claimWithSources).join("; ") || "None recorded"}`,
      `Market position: ${claimWithSources(product.marketPosition)}`,
      `Tone: ${claimWithSources(product.toneOfVoice)}`,
      `Current offers: ${product.currentOffers.map(claimWithSources).join("; ") || "None identified"}`,
      `Free option: ${product.hasFreePlan ? "Free plan" : product.hasFreeTrial ? "Free trial" : "None identified"}`,
      ...(product.sourceUrls?.length
        ? product.sourceUrls.map((sourceUrl) => `Evidence source: ${sourceUrl}`)
        : ["Evidence sources: None saved"]),
      `Evidence status: ${evidenceStatusText(product.evidenceStatus)}`,
      "",
    );
  }
  lines.push("FEATURE MATRIX");
  if (report.comparison?.featureMatrix) {
    lines.push(`Feature | ${report.comparison.featureMatrix.productNames.join(" | ")}`);
    for (const feature of report.comparison.featureMatrix.features) {
      lines.push(`${feature.name} | ${feature.coverage.map((covered, index) => {
        const sources = feature.sourceUrls?.[index] ?? [];
        return covered ? `Yes${sources.length ? ` [Sources: ${sources.join(", ")}]` : ""}` : "No";
      }).join(" | ")}`);
    }
  }
  lines.push("", "SWOT ANALYSIS");
  for (const entry of report.swot?.competitors ?? []) {
    lines.push(`${entry.productName} relative to the subject — ${entry.officialUrl}`);
    for (const [key, label] of categoryNames) {
      lines.push(`${label}:`);
      for (const finding of entry.relativeToSubject[key]) lines.push(`• ${finding}`);
    }
    lines.push("");
  }
  lines.push("OVERALL COMPARISON");
  if (report.swot) {
    for (const [key, label] of categoryNames) {
      lines.push(`${label}:`);
      for (const finding of report.swot.overall[key]) lines.push(`• ${finding}`);
    }
  } else {
    lines.push("No SWOT findings are available.");
  }
  return lines.flatMap((line) => wrapLine(toPdfAscii(line), 92));
}

function toPdfAscii(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[•·]/g, "-")
    .replace(/[–—]/g, "-")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[^\x20-\x7E]/g, "?");
}

function wrapLine(value: string, width: number): string[] {
  if (!value) return [""];
  const words = value.split(/\s+/);
  const wrapped: string[] = [];
  let current = "";
  for (const word of words) {
    if (word.length > width) {
      if (current) wrapped.push(current);
      for (let offset = 0; offset < word.length; offset += width) wrapped.push(word.slice(offset, offset + width));
      current = "";
      continue;
    }
    if (current && current.length + word.length + 1 > width) {
      wrapped.push(current);
      current = word;
    } else {
      current = current ? `${current} ${word}` : word;
    }
  }
  if (current) wrapped.push(current);
  return wrapped;
}

function pdfLiteral(value: string): string {
  return value.replaceAll("\\", "\\\\").replaceAll("(", "\\(").replaceAll(")", "\\)");
}

export function buildPdfReport(report: ComparisonReportData): Buffer {
  const lines = reportLines(report);
  const pages: string[][] = [];
  for (let offset = 0; offset < lines.length; offset += 50) pages.push(lines.slice(offset, offset + 50));

  const objects: string[] = [];
  objects[1] = "<< /Type /Catalog /Pages 2 0 R >>";
  const pageIds = pages.map((_, index) => 4 + index * 2);
  objects[2] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pages.length} >>`;
  objects[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>";

  pages.forEach((pageLines, index) => {
    const pageId = pageIds[index]!;
    const streamId = pageId + 1;
    const stream = pageLines.map((line, lineIndex) => {
      const y = 744 - lineIndex * 14;
      return `BT /F1 9 Tf 48 ${y} Td (${pdfLiteral(line)}) Tj ET`;
    }).join("\n");
    objects[pageId] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${streamId} 0 R >>`;
    objects[streamId] = `<< /Length ${Buffer.byteLength(stream, "ascii")} >>\nstream\n${stream}\nendstream`;
  });

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (let id = 1; id < objects.length; id += 1) {
    offsets[id] = Buffer.byteLength(pdf, "ascii");
    pdf += `${id} 0 obj\n${objects[id]}\nendobj\n`;
  }
  const xrefOffset = Buffer.byteLength(pdf, "ascii");
  pdf += `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
  for (let id = 1; id < objects.length; id += 1) pdf += `${String(offsets[id]).padStart(10, "0")} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return Buffer.from(pdf, "ascii");
}
