import type { Company, CompanyRankingResult } from '@/types/domain';

export interface SearchQueryInput {
  query: string;
  budgetMin?: number;
  budgetMax?: number;
  serviceCategory?: string;
}

const STOP_WORDS = new Set([
  'i',
  'want',
  'need',
  'for',
  'my',
  'a',
  'an',
  'the',
  'to',
  'and',
  'with',
  'in',
  'of',
  'system',
  'application',
  'platform',
  'software',
  'develop',
  'build',
  'create',
  'company',
  'website',
]);

export function extractQueryKeywords(query: string): string[] {
  return query
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));
}

/**
 * Bayesian smoothed rating:
 * (v / (v + m)) * R + (m / (v + m)) * C
 * where R = company avg rating, v = reviewCount, m = prior weight (3), C = prior mean (4.0)
 * Returns null if company has 0 reviews so we never assign 0 stars to new companies.
 */
export function computeSmoothedRating(
  averageRating: number | null,
  reviewCount: number
): number | null {
  if (averageRating === null || reviewCount <= 0) {
    return null;
  }
  const priorMean = 4.0;
  const priorWeight = 3;
  const smoothed =
    (reviewCount / (reviewCount + priorWeight)) * averageRating +
    (priorWeight / (reviewCount + priorWeight)) * priorMean;
  return Number(smoothed.toFixed(2));
}

/**
 * Deterministic ranking engine (swappable with Sentence Transformers later).
 * Weights:
 * - Requirement relevance: 45%
 * - Customer ratings:      25%
 * - Relevant experience:   15%
 * - Availability & resp.:  10%
 * - Budget compatibility:   5%
 */
export function rankCompanies(
  companies: Company[],
  input: SearchQueryInput
): CompanyRankingResult[] {
  const keywords = extractQueryKeywords(input.query);
  const currentYear = 2026;

  return companies
    .filter((c) => !c.suspended && c.verificationStatus !== 'REJECTED')
    .map((company) => {
      // 1. Relevance (45 pts)
      const searchableCorpus = [
        company.name,
        company.tagline,
        company.description,
        ...company.technologies,
        ...company.services.flatMap((s) => [s.name, s.category, s.description, ...s.tags]),
        ...company.portfolio.flatMap((p) => [p.name, p.category, p.description, ...p.technologies]),
      ]
        .join(' ')
        .toLowerCase();

      const matchedTerms: string[] = [];
      for (const kw of keywords) {
        if (searchableCorpus.includes(kw)) {
          matchedTerms.push(kw);
        }
      }

      let relevanceRatio = 0;
      if (keywords.length === 0) {
        relevanceRatio = 0.65;
      } else {
        relevanceRatio = Math.min(1, matchedTerms.length / Math.max(1, Math.min(keywords.length, 4)));
      }
      if (
        input.serviceCategory &&
        input.serviceCategory !== 'ALL' &&
        company.services.some(
          (s) => s.category.toLowerCase() === input.serviceCategory?.toLowerCase()
        )
      ) {
        relevanceRatio = Math.min(1, relevanceRatio + 0.25);
      }
      const relevance = Number((relevanceRatio * 45).toFixed(2));

      // 2. Customer Ratings (25 pts) — handle unavailable ratings fairly (neutral baseline 12.5 for new companies)
      const smoothedRating = computeSmoothedRating(company.averageRating, company.reviewCount);
      const ratings =
        smoothedRating !== null
          ? Number(((smoothedRating / 5) * 25).toFixed(2))
          : 12.5; // Neutral mid-score so new companies are not penalized with 0 stars

      // 3. Relevant Experience (15 pts)
      const yearsActive = Math.max(0, currentYear - company.yearEstablished);
      const experienceRatio = Math.min(
        1,
        yearsActive * 0.08 + company.portfolio.length * 0.12 + company.completedDealsCount * 0.04
      );
      const experience = Number((experienceRatio * 15).toFixed(2));

      // 4. Availability & Responsiveness (10 pts)
      const availScore =
        company.availability === 'AVAILABLE'
          ? 6
          : company.availability === 'LIMITED'
          ? 3.5
          : 1;
      const respScore = company.avgResponseHours <= 4 ? 4 : company.avgResponseHours <= 12 ? 3 : 1.5;
      const availability = Number((availScore + respScore).toFixed(2));

      // 5. Budget Compatibility (5 pts)
      let budget = 3.5; // neutral if no budget specified
      if (input.budgetMax && input.budgetMax > 0) {
        const userMid = ((input.budgetMin || 0) + input.budgetMax) / 2;
        if (userMid >= company.minProjectBudget && userMid <= company.maxProjectBudget) {
          budget = 5;
        } else if (
          input.budgetMax >= company.minProjectBudget * 0.8 &&
          (input.budgetMin || 0) <= company.maxProjectBudget * 1.2
        ) {
          budget = 3;
        } else {
          budget = 1;
        }
      }

      const totalScore = Number(
        Math.min(100, relevance + ratings + experience + availability + budget).toFixed(1)
      );

      const matchExplanation =
        matchedTerms.length > 0
          ? `Matched keywords: ${matchedTerms.slice(0, 5).join(', ')}`
          : company.isNewCompany
          ? 'New Company — neutral rating prior applied'
          : 'General capability match';

      return {
        company,
        totalScore,
        breakdown: {
          relevance,
          ratings,
          experience,
          availability,
          budget,
        },
        smoothedRating,
        matchedTerms,
        matchExplanation,
      };
    })
    .sort((a, b) => b.totalScore - a.totalScore);
}
