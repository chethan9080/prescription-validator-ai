import Tesseract from 'tesseract.js';
import sharp from 'sharp';
import { execFile } from 'child_process';
import { promisify } from 'util';
import path from 'path';
import fs from 'fs/promises';
import os from 'os';

const execFileAsync = promisify(execFile);
const PDF_MIME = 'application/pdf';

/**
 * Run Tesseract OCR on a single image file path.
 */
const recognizeImage = async (imagePath) => {
  const { data } = await Tesseract.recognize(imagePath, 'eng', {
    logger: () => {},
  });
  return data.text.trim();
};

/**
 * Convert PDF pages to images using ghostscript, then OCR each page.
 * Ghostscript is required: brew install ghostscript / apt-get install ghostscript
 */
const extractFromPdf = async (filePath, maxPages = 5) => {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'rx-ocr-'));

  try {
    const outputPattern = path.join(tmpDir, 'page-%d.png');

    // Use ghostscript to render PDF pages to PNG
    await execFileAsync('gs', [
      '-dNOPAUSE',
      '-dBATCH',
      '-dSAFER',
      `-dLastPage=${maxPages}`,
      '-sDEVICE=png16m',
      '-r200',
      `-sOutputFile=${outputPattern}`,
      filePath,
    ]);

    const files = (await fs.readdir(tmpDir))
      .filter((f) => f.endsWith('.png'))
      .sort()
      .map((f) => path.join(tmpDir, f));

    if (!files.length) return '';

    const texts = await Promise.all(files.map(recognizeImage));
    return texts.join('\n\n');
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
};

/**
 * Pre-process image with sharp for better OCR accuracy:
 * - Convert to greyscale
 * - Increase contrast
 * - Normalise levels
 */
const preprocessImage = async (inputPath) => {
  const tmpPath = inputPath.replace(/(\.\w+)$/, '_processed$1');
  await sharp(inputPath)
    .greyscale()
    .normalise()
    .sharpen()
    .toFile(tmpPath);
  return tmpPath;
};

export const OcrService = {
  extractText: async (file) => {
    if (file.mimetype === PDF_MIME) {
      return extractFromPdf(file.path);
    }

    // Pre-process image for better accuracy
    let processedPath = null;
    try {
      processedPath = await preprocessImage(file.path);
      return await recognizeImage(processedPath);
    } finally {
      if (processedPath) await fs.unlink(processedPath).catch(() => null);
    }
  },
};
