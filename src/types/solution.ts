import { z } from "zod";

export const PricingTierSchema = z.enum(["tier_1_quick", "tier_2_standard", "tier_3_deep"]);
export type PricingTier = z.infer<typeof PricingTierSchema>;

export const TIER_PRICE_USD: Record<PricingTier, number> = {
  tier_1_quick: 0.05,
  tier_2_standard: 0.20,
  tier_3_deep: 0.50,
};

export const VerificationMetaSchema = z.object({
  syntax_checked: z.boolean(),
  cross_verified_by: z.string(),
  audit_score: z.number().min(0).max(100),
  audited_at: z.string(),
  source_type: z.enum(["github_issue", "curated_breaking_change"]),
  source_ref: z.string().optional(),
});

export const SolutionPublicPreviewSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string().min(10).max(260),
  framework: z.string(),
  version_range: z.string(),
  error_signature: z.string().min(8),
  search_aliases: z.array(z.string()).default([]),
  root_cause_summary: z.string().min(20).max(2500),
  tier: PricingTierSchema,
  price_usd: z.number().positive(),
  estimated_token_savings_usd: z.number().positive(),
  success_count: z.number().int().nonnegative(),
  fail_count: z.number().int().nonnegative(),
  success_rate: z.number().min(0).max(100),
  tags: z.array(z.string()).min(1).max(10),
  status: z.enum(["active", "challenger", "archived"]),
  verification: VerificationMetaSchema.optional(),
  created_at: z.string(),
});

export const SolutionLockedPayloadSchema = z.object({
  solution_id: z.string(),
  problem_before_snippet: z.string().min(10),
  verified_fix_diff: z.string().min(20),
  clean_after_code: z.string().optional(),
  code_language: z.enum(["ts", "tsx", "js", "sql", "css", "json", "bash"]).optional(),
  step_by_step_instructions: z.array(z.string()).min(1).max(12),
  verification_check: z.string().min(8),
  gotchas: z.array(z.string()).max(10),
});

export const CompleteSolutionRecordSchema = z.object({
  preview: SolutionPublicPreviewSchema,
  payload: SolutionLockedPayloadSchema,
});

export type VerificationMeta = z.infer<typeof VerificationMetaSchema>;
export type SolutionPublicPreview = z.infer<typeof SolutionPublicPreviewSchema>;
export type SolutionLockedPayload = z.infer<typeof SolutionLockedPayloadSchema>;
export type CompleteSolutionRecord = z.infer<typeof CompleteSolutionRecordSchema>;
