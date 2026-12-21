export interface AccessoryDetailResponse {
  accessoryID: number;
  accessoryCode: string;
  accessoryName: string;
  categoryID: number;
  brandAccessoryID: number;
  description: string;
  price: number;
  costPrice: number;
  stockQuantity: number;
  minStockLevel: number;
  maxStockLevel: number;
  compatibleCarModels: string | string[];
  imagePath: string;
  installationVideo: string;
  warrantyMonths: number;
  createdBy: number;
}

export interface AccessoriesListItem {
  accessoryID: number;
  accessoryName: string;
  price: number;
  costPrice?: number | null;
  imagePath: string;
  categoryName: string;
  brandName: string;
  stockQuantity: number;
}

/** Một dòng của GET /accessories/inactive (phụ kiện đã ngừng bán). */
export interface InactiveAccessoryItem {
  accessoryID: number;
  accessoryCode: string;
  accessoryName: string;
  categoryID: number;
  categoryName: string | null;
  /** false → khôi phục bị từ chối (422) cho tới khi bật lại danh mục */
  categoryIsActive: boolean;
  price: number;
  stockQuantity: number;
  imagePath: string | null;
  updatedDate: string;
}

export interface InactiveAccessoryListResponse {
  data: InactiveAccessoryItem[];
  totalCount: number;
}

export interface AccessoryListResponse {
  items: AccessoriesListItem[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
