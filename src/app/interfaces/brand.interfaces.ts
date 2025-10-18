export interface Brand {
  id: string;
  name: string;
  description?: string;
  slug?: string;
  image?: string;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  count?: number
}

export interface CreateBrandRequest {
  name: string;
  description?: string;
  slug?: string;
  image?: string;
  isActive?: boolean;
}

export interface UpdateBrandRequest extends Partial<CreateBrandRequest> {}

export interface BrandResponse {
  success: boolean;
  data: Brand;
}

export interface BrandsResponse {
  success: boolean;
  data: Brand[];
}

export interface PaginatedBrandsResponse {
  success: boolean;
  data: Brand[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
} 