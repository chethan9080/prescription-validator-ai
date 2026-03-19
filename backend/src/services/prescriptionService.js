import { PrescriptionModel } from '../models/prescriptionModel.js';
import { MedicineModel } from '../models/medicineModel.js';
import { StorageService } from './storageService.js';
import { OcrService } from './ocrService.js';
import { parseMedicines } from './medicineParser.js';
import { ValidationService } from './validationService.js';
import { AppError } from '../middleware/errorHandler.js';

export const PrescriptionService = {
  getAll: (userId) => PrescriptionModel.findAll(userId),

  getById: async (id, userId) => {
    const prescription = await PrescriptionModel.findById(Number(id));
    if (!prescription) throw new AppError('Prescription not found', 404);
    if (prescription.user_id !== userId) throw new AppError('Forbidden', 403);
    return prescription;
  },

  upload: async (file, userId) => {
    if (!file) throw new AppError('No file provided', 400);

    // 1. Persist file to storage
    const fileUrl = await StorageService.save(file);

    // 2. Run OCR on the uploaded file (still on disk at file.path)
    let extractedText = null;
    let medicines = [];

    try {
      extractedText = await OcrService.extractText(file);
      medicines = parseMedicines(extractedText);
    } catch (err) {
      // OCR failure is non-fatal — prescription is still saved
      console.error('[OCR] extraction failed:', err.message);
    }

    // 3. Save prescription + medicines in a single transaction
    const prescription = await PrescriptionModel.createWithMedicines({
      user_id: userId,
      file_url: fileUrl,
      extracted_text: extractedText,
    }, medicines);

    // 4. Auto-run validation if medicines were extracted
    if (medicines.length) {
      try {
        await ValidationService.validate(prescription.id);
      } catch (err) {
        console.error('[Validation] auto-validation failed:', err.message);
      }
    }

    return PrescriptionModel.findById(prescription.id);
  },

  // Re-run OCR on an existing prescription (e.g. manual retry)
  reprocess: async (id, userId) => {
    const prescription = await PrescriptionService.getById(id, userId);

    // Resolve local file path from URL
    const localPath = prescription.file_url.replace(
      /^https?:\/\/[^/]+\//,
      ''
    );

    let extractedText = null;
    let medicines = [];

    try {
      // Build a minimal file-like object for OcrService
      extractedText = await OcrService.extractText({ path: localPath, mimetype: guessMime(localPath) });
      medicines = parseMedicines(extractedText);
    } catch (err) {
      throw new AppError(`OCR reprocessing failed: ${err.message}`, 422);
    }

    // Update prescription text
    await PrescriptionModel.update(Number(id), { extracted_text: extractedText });

    // Replace medicines
    await MedicineModel.deleteByPrescription(Number(id));
    if (medicines.length) {
      await MedicineModel.createMany(
        medicines.map((m) => ({ ...m, prescription_id: Number(id) }))
      );
      // Re-run validation with updated medicines
      try {
        await ValidationService.validate(Number(id));
      } catch (err) {
        console.error('[Validation] reprocess validation failed:', err.message);
      }
    }

    return PrescriptionModel.findById(Number(id));
  },

  delete: async (id, userId) => {
    const prescription = await PrescriptionService.getById(id, userId);
    await StorageService.delete(prescription.file_url);
    return PrescriptionModel.deleteById(Number(id));
  },
};

const guessMime = (filePath) =>
  filePath.endsWith('.pdf') ? 'application/pdf' : 'image/jpeg';
