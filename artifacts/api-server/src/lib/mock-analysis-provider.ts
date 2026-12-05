import type { AnalysisProvider } from "./analysis-provider";
import type { ComparisonResult, Product, ProductComparison, SwotResult } from "./comparison-schemas";

type SampleProduct = Product & {
  pricingTiers: ProductComparison["pricingTiers"];
  hasFreePlan: boolean;
  hasFreeTrial: boolean;
  keyFeatures: string[];
  marketPosition: string;
  toneOfVoice: string;
  currentOffers: string[];
};

const notesProducts: SampleProduct[] = [
  sample("Evernote", "https://evernote.com", "A flexible workspace for capturing and finding notes across devices.", "$14.99/month", ["web clipping", "OCR search", "tasks"], "A mature personal knowledge and note-capture tool.", "Practical and productivity-focused."),
  sample("Coda", "https://coda.io", "Docs that combine writing, structured data, and lightweight apps.", "$10/month per Doc Maker", ["connected tables", "automations", "packs"], "A configurable document platform that blends docs and apps.", "Inventive and builder-oriented."),
  sample("Confluence", "https://www.atlassian.com/software/confluence", "Team knowledge pages connected to project workflows.", "$6.40/user/month", ["team spaces", "templates", "Jira integration"], "An enterprise knowledge hub for collaborative teams.", "Structured and team-focused."),
  sample("Obsidian", "https://obsidian.md", "Local-first Markdown notes linked into a personal knowledge graph.", "$5/month for Sync", ["backlinks", "local vaults", "community plugins"], "A customizable knowledge system for individual power users.", "Independent and technically minded."),
  sample("Craft", "https://www.craft.do", "Polished notes and documents for connected thinking and sharing.", "$5/month", ["nested pages", "collections", "publishing"], "A design-forward notes and document workspace.", "Warm and editorial."),
  sample("Anytype", "https://anytype.io", "A private, local-first workspace for notes and linked objects.", "Free; paid plans from $4/month", ["objects", "offline access", "end-to-end encryption"], "A privacy-oriented knowledge system for individuals.", "Community-minded and privacy-first."),
  sample("Slite", "https://slite.com", "A searchable team knowledge base with AI-assisted answers.", "$8/user/month", ["knowledge base", "verified docs", "team search"], "A focused knowledge hub for distributed teams.", "Clear and collaborative."),
  sample("Nuclino", "https://www.nuclino.com", "A lightweight shared workspace for connected team knowledge.", "$6/user/month", ["visual graph", "real-time editing", "collections"], "A simple team wiki with linked pages.", "Direct and lightweight."),
  sample("Google Docs", "https://docs.google.com", "Collaborative documents with familiar editing and sharing.", "Free; Workspace plans from $7/user/month", ["co-editing", "comments", "Drive integration"], "A general-purpose document editor used across organizations.", "Familiar and accessible."),
  sample("Dropbox Paper", "https://www.dropbox.com/paper", "Collaborative documents with task lists and media embeds.", "Included with Dropbox plans", ["comments", "tasks", "media embeds"], "A collaborative writing layer within Dropbox.", "Casual and collaborative."),
  sample("Google Keep", "https://keep.google.com", "Quick notes and lists synced across Google devices.", "Free with a Google account", ["quick capture", "reminders", "Google Workspace sync"], "A lightweight capture tool for personal notes and lists.", "Simple and familiar."),
];

const crmProducts: SampleProduct[] = [
  sample("Salesforce", "https://www.salesforce.com", "A customizable CRM platform spanning sales, service, and operations.", "$25/user/month", ["sales automation", "custom objects", "AppExchange"], "A broad enterprise CRM platform with a large ecosystem.", "Confident and enterprise-oriented."),
  sample("HubSpot CRM", "https://www.hubspot.com/products/crm", "A connected customer platform for sales, marketing, and service teams.", "Free tools; paid plans vary by hub", ["contact management", "email tracking", "automation"], "An approachable CRM connected to a wider customer platform.", "Helpful and growth-focused."),
  sample("Pipedrive", "https://www.pipedrive.com", "A sales CRM centered on visual pipelines and deal execution.", "$14/user/month", ["visual pipeline", "sales automation", "email sync"], "A sales-first CRM built around pipeline visibility.", "Energetic and sales-focused."),
  sample("Zoho CRM", "https://www.zoho.com/crm", "A configurable CRM with sales automation and analytics.", "Free for 3 users; paid from $14/user/month", ["workflow rules", "multichannel", "AI assistant"], "A value-oriented CRM within a broad business suite.", "Practical and feature-rich."),
  sample("Freshsales", "https://www.freshworks.com/crm/sales", "A sales CRM combining contact context, automation, and communication.", "Free plan; paid from $9/user/month", ["built-in phone", "lead scoring", "sequences"], "A modern sales CRM for growing teams.", "Friendly and action-oriented."),
  sample("Close", "https://www.close.com", "A sales CRM with calling, SMS, and email built into the workflow.", "$49/user/month", ["power dialer", "email sequences", "calling"], "A communication-heavy CRM for outbound sales teams.", "Fast and sales-driven."),
  sample("Copper", "https://www.copper.com", "A relationship-focused CRM integrated with Google Workspace.", "$12/user/month", ["Google Workspace sync", "pipeline", "project tracking"], "A lightweight CRM for Google Workspace-centric teams.", "Approachable and relationship-led."),
  sample("Attio", "https://attio.com", "A flexible CRM that models customer relationships and workflows.", "Free for up to 3 seats; paid from $29/user/month", ["custom objects", "enrichment", "collaboration"], "A modern, configurable CRM for relationship-driven teams.", "Modern and analytical."),
  sample("Insightly", "https://www.insightly.com", "A CRM connecting opportunity management with project delivery.", "$29/user/month", ["lead routing", "project handoff", "workflow automation"], "A mid-market CRM with post-sale project tracking.", "Steady and businesslike."),
  sample("Microsoft Dynamics 365", "https://dynamics.microsoft.com", "Enterprise customer engagement apps connected to Microsoft tools.", "$65/user/month", ["sales insights", "Microsoft 365", "Power Platform"], "An enterprise customer platform integrated with Microsoft.", "Professional and ecosystem-led."),
  sample("SugarCRM", "https://www.sugarcrm.com", "A configurable CRM for sales, service, and marketing teams.", "From $49/user/month", ["sales automation", "customer journeys", "workflow tools"], "A configurable customer platform for mid-market teams.", "Direct and business-oriented."),
];

const emailProducts: SampleProduct[] = [
  sample("Mailchimp", "https://mailchimp.com", "Email campaigns and marketing automation for growing businesses.", "Free plan; paid from $13/month", ["campaign builder", "audience segments", "landing pages"], "A broad email marketing platform for small businesses.", "Playful and accessible."),
  sample("Brevo", "https://www.brevo.com", "Email, SMS, and customer messaging with usage-based sending.", "Free plan; paid from $9/month", ["email campaigns", "SMS", "transactional email"], "A value-oriented customer messaging suite.", "Practical and approachable."),
  sample("ActiveCampaign", "https://www.activecampaign.com", "Email marketing, automation, and CRM for customer journeys.", "From $15/month", ["visual automation", "CRM", "site tracking"], "An automation-led platform for customer lifecycle marketing.", "Expert and conversion-minded."),
  sample("Kit", "https://kit.com", "Newsletter publishing and creator-focused audience growth tools.", "Free up to 10,000 subscribers; paid from $33/month", ["creator profiles", "automations", "paid newsletters"], "A creator-focused email platform for audience businesses.", "Personal and creator-first."),
  sample("Klaviyo", "https://www.klaviyo.com", "Customer data and messaging for ecommerce brands.", "Free plan; paid by contact count", ["commerce segments", "SMS", "predictive analytics"], "An ecommerce marketing platform driven by customer data.", "Data-led and commercial."),
  sample("Constant Contact", "https://www.constantcontact.com", "Email marketing and event tools for small organizations.", "From $12/month", ["campaign templates", "event marketing", "social tools"], "A long-running email platform for small businesses and nonprofits.", "Supportive and familiar."),
  sample("AWeber", "https://www.aweber.com", "Email marketing and newsletters for small businesses.", "Free plan; paid from $15/month", ["email automation", "landing pages", "web push"], "A straightforward email marketing platform for small teams.", "Friendly and practical."),
  sample("Campaign Monitor", "https://www.campaignmonitor.com", "Branded email campaigns and automation for growing teams.", "From $12/month", ["email templates", "journey builder", "analytics"], "A design-conscious campaign platform for marketing teams.", "Polished and professional."),
  sample("GetResponse", "https://www.getresponse.com", "Email campaigns, automation, and conversion tools in one suite.", "Free plan; paid from $19/month", ["webinars", "automation", "funnels"], "A broad marketing suite with campaign and funnel tools.", "Optimistic and promotional."),
  sample("Omnisend", "https://www.omnisend.com", "Email and SMS automation designed for ecommerce.", "Free plan; paid from $16/month", ["ecommerce automation", "SMS", "product recommendations"], "An ecommerce messaging platform for online stores.", "Direct and commerce-focused."),
  sample("Twilio SendGrid", "https://sendgrid.com", "Email delivery and marketing campaigns for businesses.", "Free trial; paid from $19.95/month", ["email API", "campaigns", "delivery analytics"], "A combined email delivery and campaign platform.", "Technical and performance-focused."),
];

function sample(
  name: string,
  officialUrl: string,
  oneLiner: string,
  startingPrice: string,
  keyFeatures: string[],
  marketPosition: string,
  toneOfVoice: string,
): SampleProduct {
  return {
    name, officialUrl, oneLiner,
    pricingTiers: [
      { name: "Starter", price: startingPrice, description: "Core tools for individuals and smaller teams.", sourceUrls: [] },
      { name: "Business", price: "Custom or higher usage", description: "Expanded collaboration and administration.", sourceUrls: [] },
    ],
    hasFreePlan: /\bfree\b/i.test(startingPrice) && !/free trial/i.test(startingPrice),
    hasFreeTrial: /free trial/i.test(startingPrice),
    keyFeatures,
    marketPosition,
    toneOfVoice,
    currentOffers: [],
  };
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const FEATURE_SET = ["Collaboration", "Automation", "Analytics", "Integrations", "Mobile access", "Custom workflows"];

function categoryFor(input: string): "notes" | "crm" | "email" {
  const value = input.toLowerCase();
  if (/\b(crm|salesforce|hubspot|pipedrive|sales pipeline|customer relationship|sales team)\b/.test(value)) return "crm";
  if (/\b(email|newsletter|mailchimp|campaign|marketing automation|subscriber|send messages)\b/.test(value)) return "email";
  return "notes";
}

function subjectName(inputType: "url" | "text", input: string, category: "notes" | "crm" | "email"): string {
  if (inputType === "url") {
    const host = new URL(input).hostname.replace(/^www\./, "");
    const common = new Map([["notion.so", "Notion"], ["hubspot.com", "HubSpot"], ["mailchimp.com", "Mailchimp"], ["figma.com", "Figma"]]);
    if (common.has(host)) return common.get(host)!;
    const domainName = host.split(".")[0] ?? host;
    return domainName.split(/[-_]/).map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
  }
  const knownProduct = input.match(/\b(notion|hubspot|salesforce|pipedrive|mailchimp|figma)\b/i)?.[0];
  if (knownProduct) return knownProduct.charAt(0).toUpperCase() + knownProduct.slice(1).toLowerCase();
  const clean = input.trim().replace(/\s+/g, " ");
  const words = clean.split(" ").slice(0, 7).join(" ");
  return words.length < clean.length ? `${words}…` : words || (category === "notes" ? "Notes workspace" : category === "crm" ? "CRM platform" : "Email marketing tool");
}

function relatedSamples(input: string): SampleProduct[] {
  const category = categoryFor(input);
  return category === "crm" ? crmProducts : category === "email" ? emailProducts : notesProducts;
}

function subjectProduct(inputType: "url" | "text", input: string): Product {
  const category = categoryFor(input);
  if (inputType === "text") {
    const brandMention = input.match(/\b(notion|evernote|coda|confluence|obsidian|craft|anytype|slite|nuclino|google docs|hubspot|salesforce|pipedrive|zoho crm|freshsales|mailchimp|brevo|activecampaign|klaviyo|figma)\b/i)?.[0]?.toLowerCase();
    const known = brandMention
      ? [...notesProducts, ...crmProducts, ...emailProducts].find((product) => product.name.toLowerCase().includes(brandMention))
      : undefined;
    if (known) return { name: known.name, officialUrl: known.officialUrl, oneLiner: input.trim().slice(0, 400) };
  }
  const officialUrl = inputType === "url" ? input : category === "crm" ? "https://example.com/crm" : category === "email" ? "https://example.com/email" : "https://example.com/notes";
  return {
    name: subjectName(inputType, input, category),
    officialUrl,
    oneLiner: inputType === "text" ? input.trim().slice(0, 400) : `The product submitted at ${new URL(input).hostname}.`,
  };
}

export class MockAnalysisProvider implements AnalysisProvider {
  readonly name = "mock" as const;
  readonly model = "mock-competitor-lens-v1";

  constructor(private readonly delayMs = 1500) {}

  async findCompetitors(inputType: "url" | "text", input: string, count: number) {
    if (process.env.NODE_ENV === "test" && process.env.MOCK_PROVIDER_THROW_AT === "find_competitors") {
      throw new Error("Injected mock provider failure for integration testing.");
    }
    await wait(this.delayMs);
    const subject = subjectProduct(inputType, input);
    const subjectHost = new URL(subject.officialUrl).hostname.replace(/^www\./, "");
    const candidates = relatedSamples(input)
      .filter((candidate) => candidate.name.toLowerCase() !== subject.name.toLowerCase()
        && new URL(candidate.officialUrl).hostname.replace(/^www\./, "") !== subjectHost);
    let filler = 0;
    while (candidates.length < count) {
      const sampleProduct = relatedSamples(input)[filler % relatedSamples(input).length]!;
      const slug = sampleProduct.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      candidates.push({
        ...sampleProduct,
        name: `${sampleProduct.name} Alternative ${filler + 1}`,
        officialUrl: `https://${slug}-alternative-${filler + 1}.example`,
        oneLiner: `Illustrative sample alternative based on ${sampleProduct.name}; vendor details are not verified.`,
      });
      filler += 1;
    }
    const competitors = candidates.slice(0, count)
      .map(({ name, officialUrl, oneLiner }) => ({
        name,
        officialUrl,
        oneLiner,
        searchEvidenceUrls: [],
      }));
    return {
      subject: { ...subject, searchEvidenceUrls: [] },
      competitors,
    };
  }

  async compare(products: Product[], _pageTextByUrl: Record<string, string>, count: number): Promise<ComparisonResult> {
    await wait(this.delayMs);
    const analysisProducts = products.map(({ name, officialUrl, oneLiner }) => ({ name, officialUrl, oneLiner }));
    const allSamples = [...notesProducts, ...crmProducts, ...emailProducts];
    const sampleProducts = analysisProducts.slice(1).map((product) => allSamples.find((sampleProduct) => sampleProduct.officialUrl === product.officialUrl)
      ?? sample("Sample competitor", product.officialUrl, product.oneLiner, "Pricing varies", ["Core workflows"], "A relevant software alternative.", "Professional."));
    const comparisons: ProductComparison[] = [
      {
        product: analysisProducts[0]!,
        sourceUrls: [],
        pricingTiers: [{ name: "Entry plan", price: "Varies by product", description: "Review the vendor's current pricing page.", sourceUrls: [] }],
        hasFreePlan: false,
        freePlanSourceUrls: [],
        hasFreeTrial: false,
        freeTrialSourceUrls: [],
        keyFeatures: ["Core workflow", "Collaboration", "Integrations"].map((text) => ({ text, sourceUrls: [] })),
        marketPosition: { text: "The submitted subject product; market position requires current website research.", sourceUrls: [] },
        toneOfVoice: { text: "Not yet researched from website copy.", sourceUrls: [] },
        currentOffers: [],
      },
      ...sampleProducts.slice(0, count).map(({ pricingTiers, hasFreePlan, hasFreeTrial, keyFeatures, marketPosition, toneOfVoice, currentOffers }, index) => ({
         product: analysisProducts[index + 1]!,
        sourceUrls: [],
        pricingTiers: pricingTiers.map((tier) => ({ ...tier, sourceUrls: [] })),
        hasFreePlan, freePlanSourceUrls: [], hasFreeTrial, freeTrialSourceUrls: [],
        keyFeatures: keyFeatures.map((text) => ({ text, sourceUrls: [] })),
        marketPosition: { text: marketPosition, sourceUrls: [] },
        toneOfVoice: { text: toneOfVoice, sourceUrls: [] },
        currentOffers: currentOffers.map((text) => ({ text, sourceUrls: [] })),
      })),
    ];
    const productNames = comparisons.map((item) => item.product.name);
    const features = FEATURE_SET.map((name, featureIndex) => ({
      name,
      coverage: productNames.map((_, productIndex) => productIndex === 0 || ((productIndex + featureIndex) % 3 !== 1)),
      sourceUrls: productNames.map(() => []),
    }));
    return {
      products: comparisons,
      featureMatrix: { productNames, features },
      executiveSummary: `A ${count}-competitor mock comparison for ${analysisProducts[0]!.name}. Website scraping is deferred; pricing and positioning are illustrative sample data, not verified current vendor claims.`,
      executiveSummaryClaims: [],
      typicalPriceRange: "Illustrative sample pricing; verify with vendors",
    };
  }

  async swot(subject: Product, comparisons: ProductComparison[], count: number): Promise<SwotResult> {
    await wait(this.delayMs);
    return {
      competitors: comparisons.slice(1, count + 1).map(({ product }) => ({
        productName: product.name,
        officialUrl: product.officialUrl,
        relativeToSubject: {
          strengths: [`${product.name} has a differentiated product focus.`],
          weaknesses: ["Website and feature evidence has not yet been scraped."],
          opportunities: [`Could win users comparing it with ${subject.name}.`],
          threats: ["Pricing and competitive claims need current-source verification."],
        },
      })),
      overall: {
        strengths: ["The subject can be compared on a consistent feature set."],
        weaknesses: ["This mock phase does not read live vendor websites."],
        opportunities: ["Add source-backed pricing and positioning in the scraper phase."],
        threats: ["Sample details may be incomplete or outdated."],
      },
    };
  }
}
