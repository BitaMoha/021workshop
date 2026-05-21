export const WORD_ALIASES: Record<string, string[]> = {
  'CI/CD': ['ci cd', 'ci/cd', 'continuous integration', 'continuous delivery', 'continuous deployment'],
  'MVP': ['mvp', 'minimum viable product'],
  'ROI': ['roi', 'return on investment'],
  'API': ['api', 'apis'],
  'DevOps': ['devops'],
  'KPI': ['kpi', 'kpis', 'key performance indicator'],
  'SLA': ['sla', 'service level agreement'],
  'SLO': ['slo', 'service level objective'],
  'WIP limit': ['wip limit', 'wip'],
  'A/B test': ['a/b test', 'ab test', 'a b test', 'split test'],
};

export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/['']/g, "'")
    .replace(/[""]/g, '"');
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function detectWords(
  transcript: string,
  cardWords: string[],
  alreadyFilled: Set<string>
): string[] {
  const normalized = normalizeText(transcript);
  const detected: string[] = [];

  for (const word of cardWords) {
    if (alreadyFilled.has(word)) continue;

    const lowerWord = word.toLowerCase();

    // Check aliases first
    const aliasKey = Object.keys(WORD_ALIASES).find(
      (k) => k.toLowerCase() === lowerWord
    );
    const variants = aliasKey
      ? [lowerWord, ...WORD_ALIASES[aliasKey]]
      : [lowerWord];

    const matched = variants.some((variant) => {
      const escaped = escapeRegex(variant);
      // Word-boundary for single words; substring match for phrases
      const pattern = variant.includes(' ')
        ? escaped
        : `\\b${escaped}\\b`;
      return new RegExp(pattern, 'i').test(normalized);
    });

    if (matched) detected.push(word);
  }

  return detected;
}
