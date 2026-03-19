import 'dotenv/config';

export const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT, 10) || 3000,
  apiPrefix: process.env.API_PREFIX || '/api/v1',
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  cors: {
    allowedOrigins: (process.env.ALLOWED_ORIGINS || '').split(','),
  },
  anthropic: {
    apiKey: process.env.ANTHROPIC_API_KEY,
    model: process.env.ANTHROPIC_MODEL || 'claude-3-5-haiku-20241022',
    maxTokens: parseInt(process.env.ANTHROPIC_MAX_TOKENS, 10) || 1024,
  },
  upload: {
    // 'local' | 's3' — swap provider without changing service logic
    provider: process.env.UPLOAD_PROVIDER || 'local',
    localDir: process.env.UPLOAD_LOCAL_DIR || 'uploads',
    maxFileSizeMb: parseInt(process.env.UPLOAD_MAX_FILE_SIZE_MB, 10) || 10,
    baseUrl: process.env.UPLOAD_BASE_URL || `http://localhost:${process.env.PORT || 3000}`,
    // S3 (used when provider = 's3')
    s3: {
      bucket: process.env.AWS_S3_BUCKET,
      region: process.env.AWS_REGION,
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
  },
};
