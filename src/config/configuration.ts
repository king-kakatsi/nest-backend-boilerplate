/**
 * Configuration Factory
 * 
 * Centralized mapping of environment variables to application config objects. 
 * This file translates raw process.env values into a structured, type-safe 
 * format used throughout the application via the NestJS ConfigService.
 */


// _____________________________________________________________________________
// ____________________________ CONFIGURATION FACTORY __________________________


export default () => ({
  // ==========================================
  // APPLICATION SETTINGS
  // ==========================================
  app: {
    env: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT, 10) || 3000,
    name: process.env.APP_NAME || 'MyApp',
    prefix: process.env.API_PREFIX || 'api',
    version: process.env.API_VERSION || 'v1',
    url: process.env.APP_URL || `http://localhost:${parseInt(process.env.PORT, 10) || 3000}`,
    clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
    corsOrigins: (process.env.CORS_ORIGINS || 'http://localhost:3000').split(','),
  },


  // ==========================================
  // DATABASE SETTINGS
  // ==========================================
  database: {
    uri: process.env.MONGODB_URI,
  },


  // ==========================================
  // REDIS / QUEUE SETTINGS
  // ==========================================
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT, 10) || 6379,
    password: process.env.REDIS_PASSWORD || undefined,
  },


  // ==========================================
  // JWT / AUTH SETTINGS
  // ==========================================
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET,
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },


  // ==========================================
  // OAUTH PROVIDERS
  // ==========================================
  oauth: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackUrl: process.env.GOOGLE_CALLBACK_URL,
    },
    github: {
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
      callbackUrl: process.env.GITHUB_CALLBACK_URL,
    },
  },


  // ==========================================
  // MAIL PROVIDER SETTINGS
  // ==========================================
  mail: {
    provider: process.env.MAIL_PROVIDER || 'resend',
    from: {
      name: process.env.MAIL_FROM_NAME || 'MyApp',
      email: process.env.MAIL_FROM_EMAIL,
    },
    resend: {
      apiKey: process.env.RESEND_API_KEY,
    },
    sendgrid: {
      apiKey: process.env.SENDGRID_API_KEY,
    },
  },


  // ==========================================
  // STORAGE PROVIDER SETTINGS
  // ==========================================
  storage: {
    provider: process.env.STORAGE_PROVIDER || 'cloudinary',
    cloudinary: {
      cloudName: process.env.CLOUDINARY_CLOUD_NAME,
      apiKey: process.env.CLOUDINARY_API_KEY,
      apiSecret: process.env.CLOUDINARY_API_SECRET,
    },
    s3: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      region: process.env.AWS_REGION || 'us-east-1',
      bucket: process.env.AWS_S3_BUCKET,
    },
  },


  // ==========================================
  // RATE LIMITING SETTINGS
  // ==========================================
  throttle: {
    ttl: parseInt(process.env.THROTTLE_TTL, 10) || 60,
    limit: parseInt(process.env.THROTTLE_LIMIT, 10) || 100,
  },
});


// __________________________ END - CONFIGURATION FACTORY ______________________
// _____________________________________________________________________________
