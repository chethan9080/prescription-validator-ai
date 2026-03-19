import { DRUG_INTERACTIONS, normaliseDrug } from '../data/drugInteractions.js';
import { ValidationResultModel } from '../models/validationResultModel.js';
import { MedicineModel } from '../models/medicineModel.js';
import { PrescriptionModel } from '../models/prescriptionModel.js';
import { inferConditions } from './conditionInferenceService.js';
import { AppError } from '../middleware/errorHandler.js';

// Map internal severity → Prisma RiskLevel enum
const SEVERITY_TO_RISK = { HIGH: 'HIGH', MEDIUM: 'MEDIUM', LOW: 'LOW' };

// Map RiskLevel → human-readable label for API responses
export const RISK_LABEL = { HIGH: 'Critical', MEDIUM: 'Warning', LOW: 'Safe' };

/**
 * Check for duplicate medicine names in the list.
 * Returns an array of flag objects for each duplicate found.
 */
const checkDuplicates = (medicines) => {
  const seen = new Map();
  const flags = [];

  for (const med of medicines) {
    const key = normaliseDrug(med.name);
    if (seen.has(key)) {
      flags.push({
        type: 'DUPLICATE',
        severity: 'MEDIUM',
        drugs: [med.name],
        reason: `${med.name} appears more than once in the prescription`,
      });
    } else {
      seen.set(key, med.name);
    }
  }

  return flags;
};

/**
 * Check all medicine pairs against the interaction dataset.
 * Returns an array of flag objects for each interaction found.
 */
const checkInteractions = (medicines) => {
  const flags = [];
  const normalised = medicines.map((m) => ({
    original: m.name,
    key: normaliseDrug(m.name),
  }));

  for (let i = 0; i < normalised.length; i++) {
    for (let j = i + 1; j < normalised.length; j++) {
      const a = normalised[i].key;
      const b = normalised[j].key;

      const match = DRUG_INTERACTIONS.find(
        ({ drugs }) =>
          (drugs[0] === a && drugs[1] === b) ||
          (drugs[0] === b && drugs[1] === a)
      );

      if (match) {
        flags.push({
          type: 'INTERACTION',
          severity: match.severity,
          drugs: [normalised[i].original, normalised[j].original],
          reason: match.reason,
        });
      }
    }
  }

  return flags;
};

/**
 * Derive the overall risk level from all flags.
 * HIGH flag → HIGH, any MEDIUM (no HIGH) → MEDIUM, else LOW.
 */
const deriveRiskLevel = (flags) => {
  if (flags.some((f) => f.severity === 'HIGH')) return 'HIGH';
  if (flags.some((f) => f.severity === 'MEDIUM')) return 'MEDIUM';
  return 'LOW';
};

export const ValidationService = {
  /**
   * Validate medicines for a prescription and persist the result.
   * @param {number} prescriptionId
   * @returns {object} validation result with human-readable risk label
   */
  validate: async (prescriptionId) => {
    const medicines = await MedicineModel.findByPrescription(prescriptionId);

    if (!medicines.length) {
      throw new AppError('No medicines found for this prescription', 422);
    }

    const duplicateFlags = checkDuplicates(medicines);
    const interactionFlags = checkInteractions(medicines);
    const allFlags = [...duplicateFlags, ...interactionFlags];

    const riskLevel = deriveRiskLevel(allFlags);

    const result = await ValidationResultModel.upsert(prescriptionId, {
      risk_level: SEVERITY_TO_RISK[riskLevel],
      interaction_flags: allFlags,
      tamper_flag: false,
    });

    return formatResult(result);
  },

  /**
   * Fetch an existing validation result.
   */
  getByPrescription: async (prescriptionId) => {
    const result = await ValidationResultModel.findByPrescription(prescriptionId);
    if (!result) throw new AppError('No validation result found', 404);
    return formatResult(result);
  },

  /**
   * Fetch a full result report: prescription metadata + medicines + validation.
   * Used by GET /api/results/:id
   */
  getFullResult: async (prescriptionId, userId) => {
    const prescription = await PrescriptionModel.findById(prescriptionId);

    if (!prescription) throw new AppError('Prescription not found', 404);
    if (prescription.user_id !== userId) throw new AppError('Forbidden', 403);

    const { medicines, validation_result, ...prescriptionMeta } = prescription;

    const mappedMedicines = medicines.map(({ id, name, dosage, frequency, duration }) => ({
      id, name, dosage, frequency, duration,
    }));

    // Infer probable conditions from extracted medicines
    const conditions = inferConditions(medicines);

    return {
      prescription: {
        id: prescriptionMeta.id,
        file_url: prescriptionMeta.file_url,
        extracted_text: prescriptionMeta.extracted_text,
        created_at: prescriptionMeta.created_at,
      },
      medicines: mappedMedicines,
      conditions,
      validation: validation_result
        ? formatResult(validation_result)
        : null,
    };
  },

  inferConditions: async (prescriptionId, userId) => {
    const prescription = await PrescriptionModel.findById(prescriptionId);
    if (!prescription) throw new AppError('Prescription not found', 404);
    if (prescription.user_id !== userId) throw new AppError('Forbidden', 403);
    if (!prescription.medicines.length) throw new AppError('No medicines found', 422);
    return inferConditions(prescription.medicines);
  },
};

/**
 * Attach human-readable risk label to the DB result.
 */
const formatResult = (result) => ({
  ...result,
  risk_label: RISK_LABEL[result.risk_level],
});
