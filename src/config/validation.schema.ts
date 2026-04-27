import * as Joi from 'joi';





// _____________________________________________________________________________
// _____________________________ VALIDATION SCHEMA _____________________________


/**
 * validationSchema
 * 
 * Joi validation schema for application environment variables.
 * 
 * This schema defines the expected structure, types, and default values for all 
 * environment variables consumed by the application. It ensures that the system 
 * does not start with invalid or missing configuration, providing immediate 
 * feedback on infrastructure misconfigurations.
 */
export const validationSchema = Joi.object({
  // ==========================================
  // APP CONFIGURATION
  // ==========================================
  NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
  PORT: Joi.number().default(3000),
  APP_NAME: Joi.string().default('MyApp'),
  API_PREFIX: Joi.string().default('api'),
  API_VERSION: Joi.string().default('v1'),
  APP_URL: Joi.string().uri().optional().allow(''),
  CLIENT_URL: Joi.string().uri().optional().allow(''),
  CORS_ORIGINS: Joi.string().default('http://localhost:3000'),


  // ==========================================
  // DATABASE CONFIGURATION
  // ==========================================
  MONGODB_URI: Joi.string().required(),


  // ==========================================
  // REDIS CONFIGURATION
  // ==========================================
  REDIS_HOST: Joi.string().default('localhost'),
  REDIS_PORT: Joi.number().default(6379),
  REDIS_PASSWORD: Joi.string().optional().allow(''),


  // ==========================================
  // JWT CONFIGURATION
  // ==========================================
  JWT_ACCESS_SECRET: Joi.string().required(),
  JWT_ACCESS_EXPIRES_IN: Joi.string().default('15m'),
  JWT_REFRESH_SECRET: Joi.string().required(),
  JWT_REFRESH_EXPIRES_IN: Joi.string().default('7d'),


  // ==========================================
  // OAUTH CONFIGURATION (GOOGLE)
  // ==========================================
  GOOGLE_CLIENT_ID: Joi.string().optional().allow(''),
  GOOGLE_CLIENT_SECRET: Joi.string().optional().allow(''),
  GOOGLE_CALLBACK_URL: Joi.string().optional().allow(''),


  // ==========================================
  // OAUTH CONFIGURATION (GITHUB)
  // ==========================================
  GITHUB_CLIENT_ID: Joi.string().optional().allow(''),
  GITHUB_CLIENT_SECRET: Joi.string().optional().allow(''),
  GITHUB_CALLBACK_URL: Joi.string().optional().allow(''),


  // ==========================================
  // MAIL CONFIGURATION
  // ==========================================
  MAIL_PROVIDER: Joi.string().valid('resend', 'sendgrid').default('resend'),
  MAIL_FROM_NAME: Joi.string().default('MyApp'),
  MAIL_FROM_EMAIL: Joi.string().email().required(),
  RESEND_API_KEY: Joi.string().optional().allow(''),
  SENDGRID_API_KEY: Joi.string().optional().allow(''),


  // ==========================================
  // STORAGE CONFIGURATION
  // ==========================================
  STORAGE_PROVIDER: Joi.string().valid('cloudinary', 's3').default('cloudinary'),
  CLOUDINARY_CLOUD_NAME: Joi.string().optional().allow(''),
  CLOUDINARY_API_KEY: Joi.string().optional().allow(''),
  CLOUDINARY_API_SECRET: Joi.string().optional().allow(''),
  AWS_ACCESS_KEY_ID: Joi.string().optional().allow(''),
  AWS_SECRET_ACCESS_KEY: Joi.string().optional().allow(''),
  AWS_REGION: Joi.string().optional().allow(''),
  AWS_S3_BUCKET: Joi.string().optional().allow(''),


  // ==========================================
  // RATE LIMITING CONFIGURATION
  // ==========================================
  THROTTLE_TTL: Joi.number().default(60),
  THROTTLE_LIMIT: Joi.number().default(100),
});


// ___________________________ END - VALIDATION SCHEMA _________________________
// _____________________________________________________________________________
