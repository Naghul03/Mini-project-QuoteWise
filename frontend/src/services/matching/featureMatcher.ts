import type { FeatureMatch, PricingFeature, Requirement } from '@/types/domain';

function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length > 2)
  );
}

function jaccardSimilarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let intersection = 0;
  for (const token of a) {
    if (b.has(token)) intersection++;
  }
  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

/**
 * Deterministic feature catalog matcher designed to be swappable later
 * with Sentence Transformer embeddings + cosine similarity.
 */
export function matchRequirementToCatalog(
  requirement: Pick<Requirement, 'id' | 'featureName' | 'description'>,
  catalogFeatures: PricingFeature[]
): FeatureMatch {
  const activeFeatures = catalogFeatures.filter((f) => f.active);
  const reqNameLower = requirement.featureName.trim().toLowerCase();
  const reqFullTokens = tokenize(`${requirement.featureName} ${requirement.description}`);

  // 1. Exact Name Match
  const exact = activeFeatures.find((f) => f.name.trim().toLowerCase() === reqNameLower);
  if (exact) {
    return {
      requirementId: requirement.id,
      catalogFeatureId: exact.id,
      catalogFeatureName: exact.name,
      confidence: 1.0,
      matchMethod: 'EXACT',
      needsAdminAttention: false,
    };
  }

  // 2. Alias Match
  for (const f of activeFeatures) {
    const aliasHit = f.aliases.some(
      (alias) =>
        alias.trim().toLowerCase() === reqNameLower ||
        reqNameLower.includes(alias.trim().toLowerCase()) ||
        alias.trim().toLowerCase().includes(reqNameLower)
    );
    if (aliasHit) {
      return {
        requirementId: requirement.id,
        catalogFeatureId: f.id,
        catalogFeatureName: f.name,
        confidence: 0.9,
        matchMethod: 'ALIAS',
        needsAdminAttention: false,
      };
    }
  }

  // 3. Keyword + Token Similarity Scoring
  let bestFeature: PricingFeature | undefined;
  let bestScore = 0;
  let bestMethod: FeatureMatch['matchMethod'] = 'UNMATCHED';

  for (const f of activeFeatures) {
    const keywordText = [...f.keywords, ...f.aliases, f.name].join(' ').toLowerCase();
    const keywordTokens = tokenize(keywordText);
    const nameDescTokens = tokenize(`${f.name} ${f.description} ${f.category}`);

    let keywordOverlap = 0;
    for (const kw of f.keywords) {
      const kwLower = kw.trim().toLowerCase();
      if (
        kwLower.length > 2 &&
        (reqNameLower.includes(kwLower) ||
          requirement.description.toLowerCase().includes(kwLower))
      ) {
        keywordOverlap += 1;
      }
    }

    const tokenSim = jaccardSimilarity(reqFullTokens, new Set([...nameDescTokens, ...keywordTokens]));
    const combinedScore = Math.min(0.95, tokenSim * 0.75 + Math.min(keywordOverlap, 3) * 0.15);

    if (combinedScore > bestScore) {
      bestScore = combinedScore;
      bestFeature = f;
      bestMethod = keywordOverlap > 0 ? 'KEYWORD' : 'TOKEN_SIMILARITY';
    }
  }

  if (bestFeature && bestScore >= 0.32) {
    return {
      requirementId: requirement.id,
      catalogFeatureId: bestFeature.id,
      catalogFeatureName: bestFeature.name,
      confidence: Number(bestScore.toFixed(2)),
      matchMethod: bestMethod,
      needsAdminAttention: bestScore < 0.55,
    };
  }

  // Unmatched — NEVER invent a price; flag for administrator manual estimation/mapping
  return {
    requirementId: requirement.id,
    confidence: 0,
    matchMethod: 'UNMATCHED',
    needsAdminAttention: true,
  };
}
