import { NestFactory } from '@nestjs/core';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { WinstonModule } from 'nest-winston';
import * as winston from 'winston';
import DailyRotateFile from 'winston-daily-rotate-file';
import helmet from 'helmet';
import compression from 'compression';
import { AppModule } from './app.module';





// _____________________________________________________________________________
// ______________________________ LOGGER BUILDING ______________________________


/**
 * buildLogger
 * 
 * Configures and returns a Winston logger instance with console and daily rotate file transports.
 * 
 * @returns {LoggerService} The configured Winston logger instance
 */
function buildLogger() {
  const isDev = process.env.NODE_ENV !== 'production';

  // ============== LOGGER CONFIGURATION ==============
  return WinstonModule.createLogger({
    transports: [
      // ---------- Console Transport ----------
      new winston.transports.Console({
        format: isDev
          ? winston.format.combine(
              winston.format.timestamp({ format: 'HH:mm:ss' }),
              winston.format.colorize({ all: true }),
              winston.format.printf(
                ({ timestamp, level, message, context }) =>
                  `${String(timestamp)} [${String(context ?? 'App')}] ${level}: ${String(message)}`,
              ),
            )
          : winston.format.combine(winston.format.timestamp(), winston.format.json()),
      }),

      // ---------- Error Log File ----------
      new DailyRotateFile({
        filename: 'logs/error-%DATE%.log',
        datePattern: 'YYYY-MM-DD',
        level: 'error',
        maxFiles: '30d',
        format: winston.format.combine(winston.format.timestamp(), winston.format.json()),
      }),

      // ---------- Combined Log File ----------
      new DailyRotateFile({
        filename: 'logs/combined-%DATE%.log',
        datePattern: 'YYYY-MM-DD',
        maxFiles: '14d',
        format: winston.format.combine(winston.format.timestamp(), winston.format.json()),
      }),
    ],
  });
  // ============== END - LOGGER CONFIGURATION ==============
}


// ____________________________ END - LOGGER BUILDING ____________________________
// _____________________________________________________________________________



// _____________________________________________________________________________
// _________________________________ BOOTSTRAP _________________________________


/**
 * bootstrap
 * 
 * Initializes the NestJS application, configures security middlewares, 
 * global prefixes, versioning, validation pipes, and Swagger documentation.
 */
async function bootstrap() {
  const app = await NestFactory.create(AppModule, { logger: buildLogger() });

  const config = app.get(ConfigService);
  const appName = config.get<string>('app.name');
  const prefix = config.get<string>('app.prefix');
  const version = config.get<string>('app.version');
  const port = config.get<number>('app.port');
  const corsOrigins = config.get<string[]>('app.corsOrigins');

  // ============== SECURITY ==============
  // Apply helmet security headers and compression
  app.use(helmet());
  app.use(compression());

  // Enable CORS with environment-based origins
  app.enableCors({
    origin: corsOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  });
  // ============== END - SECURITY ==============

  // ============== ROUTING & VERSIONING ==============
  // Set global prefix and enable URI versioning
  app.setGlobalPrefix(prefix);
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: version.replace('v', ''),
  });
  // ============== END - ROUTING & VERSIONING ==============

  // ============== VALIDATION ==============
  // Set up global validation pipe for DTOs
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );
  // ============== END - VALIDATION ==============

  // ============== SWAGGER ==============
  // Build and setup Swagger documentation
  const swaggerConfig = new DocumentBuilder()
    .setTitle(`${appName} API`)
    .setDescription(`${appName} REST API documentation`)
    .setVersion('1.0')
    .addBearerAuth()
    .addServer(`http://localhost:${port}`, 'Local')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup(`${prefix}/docs`, app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
    },
  });
  // ============== END - SWAGGER ==============

  // ============== START APPLICATION ==============
  // Start the server and log initialization status
  await app.listen(port);

  console.log(`
  ┌────────────────────────────────────────────────┐
  │                                                │
  │   ${appName} is running!
  │                                                │
  │   API    → http://localhost:${port}/${prefix}/v${version.replace('v', '')}
  │   Docs   → http://localhost:${port}/${prefix}/docs
  │                                                │
  └────────────────────────────────────────────────┘
  `);
  // ============== END - START APPLICATION ==============
}


// ______________________________ END - BOOTSTRAP ______________________________
// _____________________________________________________________________________



// Run the bootstrap function
bootstrap();
