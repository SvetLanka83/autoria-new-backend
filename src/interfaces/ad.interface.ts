import { Currency } from '../enums/currency.enum';

export interface AdPrice {
  priceValue: number;
  priceCurrency: Currency;
}

export interface CreateAdDto extends AdPrice {
  title: string;
  description: string;
  contactPhone?: string;
  brandId: string;
  modelId: string;
  locationRegion: string;
  locationCity: string;
}

export type UpdateAdDto = Partial<CreateAdDto>;
export interface AdQueryDto {
  page: number;
  limit: number;
  brandId?: string;
  modelId?: string;
  region?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
}
