import fs from 'fs/promises';
import path from 'path';
import { config } from '../config/env.js';

/**
 * Local storage provider.
 * Returns a publicly accessible URL for the uploaded file.
 */
const localProvider = {
  save: async (file) => {
    // File is already on disk via multer diskStorage.
    // Return the public URL.
    const relativePath = path.relative(path.resolve('.'), file.path).replace(/\\/g, '/');
    return `${config.upload.baseUrl}/${relativePath}`;
  },

  delete: async (fileUrl) => {
    const relativePath = fileUrl.replace(`${config.upload.baseUrl}/`, '');
    await fs.unlink(path.resolve(relativePath)).catch(() => null);
  },
};

/**
 * S3 provider stub — install @aws-sdk/client-s3 and implement when ready.
 *
 * import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
 */
const s3Provider = {
  save: async (_file) => {
    throw new Error('S3 provider not yet implemented. Set UPLOAD_PROVIDER=local or implement S3.');
  },
  delete: async (_fileUrl) => {
    throw new Error('S3 provider not yet implemented.');
  },
};

const providers = { local: localProvider, s3: s3Provider };

export const StorageService = providers[config.upload.provider] ?? localProvider;
