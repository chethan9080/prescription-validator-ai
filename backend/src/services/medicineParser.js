/**
 * Parses raw OCR text to extract medicine entries.
 *
 * Handles common prescription formats:
 *   "Amoxicillin 500mg twice daily for 7 days"
 *   "Tab. Ibuprofen 400 mg - 3 times a day - 5 days"
 *   "1. Metformin 1000mg once daily x 30 days"
 */

const DOSAGE_RE = /\b(\d+(?:\.\d+)?\s*(?:mg|mcg|g|ml|iu|units?))\b/i;

const FREQUENCY_RE =
  /\b(once|twice|three\s+times?|four\s+times?|\d+\s*(?:times?\s*(?:a\s*day|daily|per\s*day)|x\s*day)|every\s+\d+\s*hours?|(?:od|bd|tds|qid|bid|tid))\b/i;

const DURATION_RE =
  /\b(?:for\s+)?(\d+\s*(?:days?|weeks?|months?)|x\s*\d+\s*(?:days?|weeks?|months?))\b/i;

// Prefixes that indicate a medicine line
const MED_LINE_RE =
  /^(?:\d+[\.\)]\s*)?(?:tab(?:let)?s?\.?\s*|cap(?:sule)?s?\.?\s*|inj(?:ection)?\.?\s*|syrup\.?\s*)?([A-Z][a-zA-Z\-]+(?:\s+[A-Z][a-zA-Z\-]+)?)/;

/**
 * Split text into candidate lines and extract medicine fields.
 * @param {string} text - Raw OCR output
 * @returns {{ name: string, dosage: string|null, frequency: string|null, duration: string|null }[]}
 */
export const parseMedicines = (text) => {
  const lines = text
    .split(/\n+/)
    .map((l) => l.trim())
    .filter((l) => l.length > 2);

  const medicines = [];

  for (const line of lines) {
    const nameMatch = line.match(MED_LINE_RE);
    if (!nameMatch) continue;

    const name = nameMatch[1].trim();
    // Skip very short matches that are likely noise
    if (name.length < 3) continue;

    const dosageMatch = line.match(DOSAGE_RE);
    const frequencyMatch = line.match(FREQUENCY_RE);
    const durationMatch = line.match(DURATION_RE);

    medicines.push({
      name,
      dosage: dosageMatch ? dosageMatch[1].replace(/\s+/, '') : null,
      frequency: frequencyMatch ? normalizeFrequency(frequencyMatch[1]) : null,
      duration: durationMatch ? durationMatch[1].trim() : null,
    });
  }

  return medicines;
};

const FREQ_MAP = {
  od: 'once daily',
  bd: 'twice daily',
  bid: 'twice daily',
  tds: 'three times daily',
  tid: 'three times daily',
  qid: 'four times daily',
};

const normalizeFrequency = (raw) => {
  const key = raw.toLowerCase().trim();
  return FREQ_MAP[key] ?? key;
};
