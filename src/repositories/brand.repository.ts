import { BrandModel, type IBrand } from '../models/brand.model';
import { CarModelModel, type ICarModel } from '../models/car-model';

class BrandRepository {
  async createBrand(data: { name: string; country?: string }): Promise<IBrand> {
    return BrandModel.create({
      name: data.name,
      country: data.country,
    });
  }

  async findBrandById(id: string): Promise<IBrand | null> {
    return BrandModel.findById(id).exec();
  }

  async findBrandByName(name: string): Promise<IBrand | null> {
    return BrandModel.findOne({
      name: name.trim().toUpperCase(),
    }).exec();
  }

  async getAllBrands(): Promise<IBrand[]> {
    return BrandModel.find().sort({ name: 1 }).exec();
  }

  async createCarModel(data: {
    name: string;
    brandId: string;
  }): Promise<ICarModel> {
    return CarModelModel.create({
      name: data.name,
      brand: data.brandId,
    });
  }

  async findCarModelById(id: string): Promise<ICarModel | null> {
    return CarModelModel.findById(id).exec();
  }

  async findCarModelByName(
    brandId: string,
    name: string,
  ): Promise<ICarModel | null> {
    return CarModelModel.findOne({
      brand: brandId,
      name: name.trim().toUpperCase(),
    }).exec();
  }

  async getModelsByBrand(brandId: string): Promise<ICarModel[]> {
    return CarModelModel.find({
      brand: brandId,
    })
      .sort({ name: 1 })
      .exec();
  }
}

export const brandRepository = new BrandRepository();
