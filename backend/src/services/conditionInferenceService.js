import { DRUG_CONDITIONS } from '../data/drugConditions.js';
import { normaliseDrug } from '../data/drugInteractions.js';

/**
 * Confidence thresholds for reporting a condition.
 * A condition must accumulate enough weight from matched drugs to be included.
 */
const SINGLE_DRUG_THRESHOLD = 0.6;   // min weight for a single drug to suggest a condition
const MULTI_DRUG_BOOST = 0.15;        // bonus per additional drug confirming same condition
const REPORT_THRESHOLD = 0.55;        // min final confidence to include in results
const MAX_CONDITIONS = 5;             // cap results

/**
 * Map confidence score (0–1) to a human-readable label.
 */
const confidenceLabel = (score) => {
  if (score >= 0.85) return 'High';
  if (score >= 0.65) return 'Moderate';
  return 'Low';
};

/**
 * Infer probable medical conditions from a list of medicine objects.
 *
 * Algorithm:
 * 1. Normalise each drug name
 * 2. Look up matching condition entries
 * 3. Accumulate weights per condition (multiple drugs → higher confidence)
 * 4. Apply multi-drug boost when 2+ drugs point to same condition
 * 5. Filter by threshold, sort by confidence, cap at MAX_CONDITIONS
 *
 * @param {{ name: string }[]} medicines
 * @returns {{ condition: string, confidence: number, confidence_label: string, supporting_drugs: string[] }[]}
 */
export const inferConditions = (medicines) => {
  // condition → { totalWeight, count, drugs[] }
  const conditionMap = new Map();

  for (const med of medicines) {
    const key = normaliseDrug(med.name);

    const matches = DRUG_CONDITIONS.filter((entry) => entry.drug === key);

    for (const match of matches) {
      if (match.weight < SINGLE_DRUG_THRESHOLD) continue;

      if (!conditionMap.has(match.condition)) {
        conditionMap.set(match.condition, {
          totalWeight: 0,
          count: 0,
          drugs: [],
        });
      }

      const entry = conditionMap.get(match.condition);
      entry.totalWeight += match.weight;
      entry.count += 1;
      entry.drugs.push(med.name);
    }
  }

  const results = [];

  for (const [condition, { totalWeight, count, drugs }] of conditionMap) {
    // Base confidence = weight of first drug
    // Multi-drug boost: each additional confirming drug adds MULTI_DRUG_BOOST
    const boost = count > 1 ? (count - 1) * MULTI_DRUG_BOOST : 0;
    const rawConfidence = Math.min(totalWeight / count + boost, 1.0);

    if (rawConfidence < REPORT_THRESHOLD) continue;

    // Round to 2 decimal places
    const confidence = Math.round(rawConfidence * 100) / 100;

    results.push({
      condition,
      confidence,
      confidence_label: confidenceLabel(confidence),
      supporting_drugs: [...new Set(drugs)], // deduplicate
    });
  }

  return results
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, MAX_CONDITIONS);
};
