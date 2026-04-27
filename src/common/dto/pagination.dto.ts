import { IsOptional, IsInt, Min, Max, IsString } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Model, Query } from 'mongoose';





// _____________________________________________________________________________
// _______________________________ PAGINATION DTO ______________________________


/**
 * PaginationDto
 * 
 * Data Transfer Object responsible for defining and validating pagination 
 * and search parameters.
 * 
 * It provides standard defaults for page and limit, and includes 
 * class-validator decorators to ensure that incoming query parameters 
 * match the expected types and constraints. It also serves as the 
 * source of metadata for Swagger API documentation.
 */
export class PaginationDto {
  @ApiPropertyOptional({ default: 1, minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;


  @ApiPropertyOptional({ default: 10, minimum: 1, maximum: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 10;


  @ApiPropertyOptional({ description: 'Search term' })
  @IsOptional()
  @IsString()
  search?: string;


  @ApiPropertyOptional({
    description: 'Sort field (prefix with - for DESC)',
    example: '-createdAt',
  })
  @IsOptional()
  @IsString()
  sort?: string = '-createdAt';
}





// __________________________________ PAGINATE _________________________________


/**
 * PaginatedResult
 * 
 * Standardized structure for returning paginated data and its associated 
 * metadata (total counts, page counts, navigation flags).
 */
export interface PaginatedResult<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}


/**
 * paginate
 * 
 * Shared utility function that orchestrates the execution of paginated 
 * Mongoose queries.
 * 
 * It handles the calculation of 'skip' and 'limit' based on the 
 * PaginationDto, applies dynamic sorting logic, and concurrently 
 * retrieves both the result data and the total document count.
 * 
 * @param {Model<any>} model The Mongoose model context (for counting)
 * @param {Query<T[], any>} query The base Mongoose query to execute
 * @param {PaginationDto} pagination The requested pagination/search parameters
 * @returns {Promise<PaginatedResult<T>>} The final wrapped result set
 */
export async function paginate<T>(
  model: Model<any>,
  query: Query<T[], any>,
  pagination: PaginationDto,
): Promise<PaginatedResult<T>> {
  const page = pagination.page || 1;
  const limit = pagination.limit || 10;
  const skip = (page - 1) * limit;

  // ---------- Sorting Logic ----------
  if (pagination.sort) {
    const sortField = pagination.sort.startsWith('-') ? pagination.sort.slice(1) : pagination.sort;
    const sortOrder = pagination.sort.startsWith('-') ? -1 : 1;
    query = query.sort({ [sortField]: sortOrder } as any);
  }

  // ---------- Data Retrieval ----------
  const [data, total] = await Promise.all([
    query.skip(skip).limit(limit).exec(),
    model.countDocuments(query.getFilter()),
  ]);

  const totalPages = Math.ceil(total / limit);

  // ---------- Result Construction ----------
  return {
    data: data as T[],
    meta: {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
  };
}


// ____________________________ END - PAGINATION DTO ___________________________
// _____________________________________________________________________________
