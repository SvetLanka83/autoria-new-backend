import { BrandModel, type IBrand } from '../models/brand.model';

import type { Types } from 'mongoose';
import { CarModelModel, ICarModel } from '../models/car-model';

// This repository is responsible for all database operations
// related to brands and car models.
class BrandRepository {
  // Create a new brand (e.g. BMW, Audi)
  async createBrand(data: { name: string; country?: string }): Promise<IBrand> {
    const brand = new BrandModel({
      name: data.name,
      country: data.country,
    });

    return brand.save();
  }

  // Find brand by id
  async findBrandById(id: string): Promise<IBrand | null> {
    return BrandModel.findById(id).exec();
  }

  // Find brand by name (used to avoid duplicates)
  async findBrandByName(name: string): Promise<IBrand | null> {
    return BrandModel.findOne({ name: name.toUpperCase() }).exec();
  }

  // Get all brands
  async getAllBrands(): Promise<IBrand[]> {
    return BrandModel.find().sort({ name: 1 }).exec();
  }

  // Update brand
  async updateBrand(
    id: string,
    data: { name?: string; country?: string },
  ): Promise<IBrand | null> {
    const update: Partial<IBrand> = {};

    if (data.name) {
      update.name = data.name.toUpperCase() as any;
    }

    if (data.country) {
      update.country = data.country as any;
    }

    return BrandModel.findByIdAndUpdate(id, update, {
      new: true,
    }).exec();
  }

  // Delete brand
  async deleteBrand(id: string): Promise<IBrand | null> {
    // Note: in a real system we might prevent deletion if models or ads exist.
    return BrandModel.findByIdAndDelete(id).exec();
  }

  // Create a new car model under a specific brand
  async createCarModel(data: {
    name: string;
    brandId: string;
  }): Promise<ICarModel> {
    const carModel = new CarModelModel({
      name: data.name,
      brand: data.brandId,
    });

    const savedModel = await carModel.save();

    // Optionally, we can also push this model into the brand.models array.
    await BrandModel.findByIdAndUpdate(data.brandId, {
      $addToSet: { models: savedModel._id as Types.ObjectId },
    }).exec();

    return savedModel;
  }

  // Get all models for a brand
  async getModelsByBrand(brandId: string): Promise<ICarModel[]> {
    return CarModelModel.find({ brand: brandId }).sort({ name: 1 }).exec();
  }
}

export const brandRepository = new BrandRepository();
