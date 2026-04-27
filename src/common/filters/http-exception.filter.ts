import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';





// _____________________________________________________________________________
// _________________________ GLOBAL EXCEPTION FILTER __________________________


/**
 * GlobalExceptionFilter
 * 
 * Catch-all exception filter that transforms unhandled errors into a 
 * standardized JSON response structure. 
 * 
 * It handles both NestJS `HttpException` instances and generic JavaScript 
 * errors. For recognized HTTP exceptions, it extracts the status code and 
 * error message. For unknown errors, it logs the stack trace and returns 
 * a generic Internal Server Error (500), ensuring that the API client 
 * always receives a consistent and predictable error payload.
 */
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);


  /**
   * catch
   * 
   * Intercepts exceptions and formats the response.
   * 
   * @param {unknown} exception The thrown exception/error
   * @param {ArgumentsHost} host Current execution context
   */
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Internal server error';
    let error = 'Internal Server Error';

    // ---------- Exception Parsing ----------
    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();

      if (typeof res === 'string') {
        message = res;
      } else if (typeof res === 'object') {
        message = (res as any).message || message;
        error = (res as any).error || error;
      }
    } else if (exception instanceof Error) {
      this.logger.error(`Unhandled exception: ${exception.message}`, exception.stack);
    }

    // ---------- Response Construction ----------
    response.status(status).json({
      success: false,
      statusCode: status,
      error,
      message,
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }
}


// _______________________ END - GLOBAL EXCEPTION FILTER _______________________
// _____________________________________________________________________________
