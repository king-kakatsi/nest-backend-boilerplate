import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';





export interface ApiResponse<T> {
  success: boolean;
  data: T;
  timestamp: string;
}


// _____________________________________________________________________________
// ___________________________ RESPONSE INTERCEPTOR ___________________________


/**
 * ResponseInterceptor
 * 
 * Global interceptor that wraps all successful API responses in a standardized 
 * envelope.
 * 
 * By applying this interceptor, the application ensures that clients always 
 * receive a consistent JSON structure containing a success flag, the actual 
 * payload, and a high-precision timestamp. This promotes predictable data 
 * parsing and simplifies client-side error/success handling.
 */
@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, ApiResponse<T>> {
  /**
   * intercept
   * 
   * Intercepts the response stream and maps the data to the standard envelope.
   * 
   * @param {ExecutionContext} _context Current execution context
   * @param {CallHandler} next The next handler in the chain
   * @returns {Observable<ApiResponse<T>>} Transformed response stream
   */
  intercept(_context: ExecutionContext, next: CallHandler): Observable<ApiResponse<T>> {
    return next.handle().pipe(
      map((data) => ({
        success: true,
        data,
        timestamp: new Date().toISOString(),
      })),
    );
  }
}


// _________________________ END - RESPONSE INTERCEPTOR ________________________
// _____________________________________________________________________________
