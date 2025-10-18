export interface Category {
  id: string;
  name: string;
  description?: string;
  slug?: string;
  image?: string;
  isActive?: boolean;
  count?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CreateCategoryRequest {
  name: string;
  description?: string;
  slug?: string;
  image?: string;
  isActive?: boolean;
}

export interface UpdateCategoryRequest extends Partial<CreateCategoryRequest> {}

export interface CategoryResponse {
  success: boolean;
  data: Category;
}

export interface CategoriesResponse {
  success: boolean;
  data: Category[];
}

export interface PaginatedCategoriesResponse {
  success: boolean;
  data: Category[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
} 