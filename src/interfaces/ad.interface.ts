import { Currency } from '../enums/currency.enum';

export interface CreateAdDto {
  title: string;
  description: string;
  contactPhone: string;
  brandId: string;
  modelId: string;
  locationRegion: string;
  locationCity: string;
  priceValue: number;
  priceCurrency: Currency;
}

export interface AdPrice {
  priceValue: number;
  priceCurrency: Currency;
}
