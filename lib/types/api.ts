export interface ApiSuccess<T> {
  success: true;
  message: string;
  data: T;
}

export interface ApiFailure {
  success: false;
  message: string;
}

export interface ApiMessageSuccess {
  success: true;
  message: string;
}

export interface PaginationMetadata {
  page: number;
  limit: number;
  totalRecords: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface PaginatedApiSuccess<T> {
  success: true;
  message: string;
  data: T[];
  pagination: PaginationMetadata;
}
