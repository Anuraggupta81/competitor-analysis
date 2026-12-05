import { z } from "zod/v4";

const urlSchema = z.string().url().refine((value) => {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}, "Expected an official HTTP(S) URL.");

export const productSchema = z.object({
  name: z.string().min(1).max(120),
  officialUrl: urlSchema,
  oneLiner: z.string().min(1).max(400),
}).strict();

export const pricingTierSchema = z.object({
  name: z.string().min(1).max(80),
  price: z.string().min(1).max(120),
  description: z.string().min(1).max(240),
  sourceUrls: z.array(urlSchema).max(4).default([]),
}).strict();

export const claimWithSourcesSchema = z.object({
  text: z.string().min(1).max(500),
  sourceUrls: z.array(urlSchema).max(4),
}).strict();

export const executiveSummaryClaimSchema = z.object({
  text: z.string().min(1).max(500),
  sources: z.array(z.object({
    productUrl: urlSchema,
    sourceUrls: z.array(urlSchema).max(4),
  }).strict()).max(11),
}).strict();

export const productComparisonSchema = z.object({
  product: productSchema,
  sourceUrls: z.array(urlSchema).max(4).default([]),
  evidenceStatus: z.enum(["verified", "incomplete", "unverified"]).optional(),
  evidenceNote: z.string().max(300).optional(),
  pricingTiers: z.array(pricingTierSchema).max(8),
  hasFreePlan: z.boolean(),
  freePlanSourceUrls: z.array(urlSchema).max(4),
  hasFreeTrial: z.boolean(),
  freeTrialSourceUrls: z.array(urlSchema).max(4),
  keyFeatures: z.array(claimWithSourcesSchema).min(1).max(12),
  marketPosition: claimWithSourcesSchema,
  toneOfVoice: claimWithSourcesSchema,
  currentOffers: z.array(claimWithSourcesSchema).max(8),
}).strict();

export const featureMatrixSchema = z.object({
  productNames: z.array(z.string().min(1)).min(2).max(11),
  features: z.array(z.object({
    name: z.string().min(1).max(120),
    coverage: z.array(z.boolean()).min(2).max(11),
    sourceUrls: z.array(z.array(urlSchema).max(4)).max(11),
  }).strict()).min(1).max(30),
}).strict();

export const searchGroundingSchema = z.object({
  sources: z.array(z.object({
    title: z.string().min(1).max(500),
    url: urlSchema,
  }).strict()).max(30),
  searchQueries: z.array(z.string().min(1).max(500)).max(20),
  searchSuggestionHtml: z.string().max(100_000).optional(),
}).strict();
export type SearchGrounding = z.infer<typeof searchGroundingSchema>;

export const findCompetitorsOutputSchema = (count: number) => z.object({
  subject: productSchema.extend({
    searchEvidenceUrls: z.array(urlSchema).max(8),
  }).strict(),
  competitors: z.array(productSchema.extend({
    searchEvidenceUrls: z.array(urlSchema).max(8),
  }).strict()).length(count),
}).strict();

export const findCompetitorsSchema = (count: number) => findCompetitorsOutputSchema(count)
  .extend({ grounding: searchGroundingSchema.optional() }).strict();

export const comparisonResultSchema = (count: number) => z.object({
  products: z.array(productComparisonSchema).length(count + 1),
  featureMatrix: featureMatrixSchema,
  executiveSummary: z.string().min(1).max(4000),
  executiveSummaryClaims: z.array(executiveSummaryClaimSchema).max(12),
  typicalPriceRange: z.string().min(1).max(120),
}).strict().superRefine((value, ctx) => {
  if (value.featureMatrix.productNames.length !== count + 1) {
    ctx.addIssue({ code: "custom", path: ["featureMatrix", "productNames"], message: "Feature matrix must include the subject and exactly N competitors." });
  }
  value.featureMatrix.features.forEach((feature, index) => {
    if (feature.coverage.length !== count + 1) {
      ctx.addIssue({ code: "custom", path: ["featureMatrix", "features", index, "coverage"], message: "Coverage must have one value per product." });
    }
    if (feature.sourceUrls.length !== count + 1) {
      ctx.addIssue({ code: "custom", path: ["featureMatrix", "features", index, "sourceUrls"], message: "Feature sources must have one list per product." });
    }
  });
});

const swotBlockSchema = z.object({
  strengths: z.array(z.string().min(1).max(300)).min(1).max(8),
  weaknesses: z.array(z.string().min(1).max(300)).min(1).max(8),
  opportunities: z.array(z.string().min(1).max(300)).min(1).max(8),
  threats: z.array(z.string().min(1).max(300)).min(1).max(8),
}).strict();

export const swotResultSchema = (count: number) => z.object({
  competitors: z.array(z.object({
    productName: z.string().min(1).max(120),
    officialUrl: urlSchema,
    relativeToSubject: swotBlockSchema,
  }).strict()).length(count),
  overall: swotBlockSchema,
}).strict();

export type Product = z.infer<typeof productSchema>;
export type ClaimWithSources = z.infer<typeof claimWithSourcesSchema>;
export type ProductComparison = z.infer<typeof productComparisonSchema>;
export type ExecutiveSummaryClaim = z.infer<typeof executiveSummaryClaimSchema>;
export type ComparisonResult = z.infer<ReturnType<typeof comparisonResultSchema>>;
export type SwotBlock = z.infer<typeof swotBlockSchema>;
export type SwotResult = z.infer<ReturnType<typeof swotResultSchema>>;
export type FindCompetitorsResult = z.infer<ReturnType<typeof findCompetitorsSchema>>;
