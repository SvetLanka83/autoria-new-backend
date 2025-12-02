import { ApiError } from '../errors/api-error';
import { brandRepository } from '../repositories/brand.repository';
import { BrandRequestModel } from '../models/brand-request.model';

// This service contains business logic for brands and car models.
class BrandService {
  // Create a single brand.
  async createBrand(name: string, country?: string) {
    const existingBrand = await brandRepository.findBrandByName(name);

    if (existingBrand) {
      throw ApiError.badRequest('Brand with this name already exists');
    }

    const brand = await brandRepository.createBrand({ name, country });

    return {
      id: brand._id.toString(),
      name: brand.name,
      country: brand.country,
    };
  }

  // Get all brands.
  async getAllBrands() {
    const brands = await brandRepository.getAllBrands();

    return brands.map((brand) => ({
      id: brand._id.toString(),
      name: brand.name,
      country: brand.country,
    }));
  }

  // Get brand by id.
  async getBrandById(id: string) {
    const brand = await brandRepository.findBrandById(id);

    if (!brand) {
      throw ApiError.notFound('Brand not found');
    }

    return {
      id: brand._id.toString(),
      name: brand.name,
      country: brand.country,
    };
  }

  // Update brand.
  async updateBrand(id: string, data: { name?: string; country?: string }) {
    const updated = await brandRepository.updateBrand(id, data);

    if (!updated) {
      throw ApiError.notFound('Brand not found');
    }

    return {
      id: updated._id.toString(),
      name: updated.name,
      country: updated.country,
    };
  }

  // Delete brand.
  async deleteBrand(id: string) {
    const deleted = await brandRepository.deleteBrand(id);

    if (!deleted) {
      throw ApiError.notFound('Brand not found');
    }

    return {
      id: deleted._id.toString(),
      name: deleted.name,
      country: deleted.country,
    };
  }

  // Create car model for brand.
  async createCarModel(brandId: string, name: string) {
    // First, make sure brand exists
    const brand = await brandRepository.findBrandById(brandId);

    if (!brand) {
      throw ApiError.notFound('Brand not found');
    }

    const model = await brandRepository.createCarModel({ brandId, name });

    return {
      id: model._id.toString(),
      name: model.name,
      brandId: brandId,
    };
  }

  // Get all models for a brand.
  async getModelsByBrand(brandId: string) {
    // We can optionally check if brand exists
    const brand = await brandRepository.findBrandById(brandId);

    if (!brand) {
      throw ApiError.notFound('Brand not found');
    }

    const models = await brandRepository.getModelsByBrand(brandId);

    return models.map((model) => ({
      id: model._id.toString(),
      name: model.name,
      brandId: brandId,
    }));
  }

  // User asks to add a missing brand.
  // We must check if brand already exists before creating a request.
  async requestMissingBrand(params: {
    name: string;
    comment?: string;
    userId: string;
    userEmail: string;
  }) {
    const { name, comment, userId, userEmail } = params;

    // 1) Check if brand already exists in DB.
    const existingBrand = await brandRepository.findBrandByName(name);

    if (existingBrand) {
      throw ApiError.badRequest('Brand with this name already exists');
    }

    // 2) Check if the same request already exists in PENDING state.
    const existingRequest = await BrandRequestModel.findOne({
      name: name.toUpperCase(),
      status: 'PENDING',
    }).exec();

    if (existingRequest) {
      throw ApiError.badRequest(
        'Brand request for this name is already pending',
      );
    }

    // 3) Create new request document.
    const request = await BrandRequestModel.create({
      name,
      comment,
      requestedByUserId: userId,
      requestedByEmail: userEmail,
    });

    // 4) In a real system here we would send an email to admin.

    return {
      id: request._id.toString(),
      name: request.name,
      comment: request.comment,
      status: request.status,
      requestedByUserId: request.requestedByUserId,
      requestedByEmail: request.requestedByEmail,
      createdAt: request.createdAt,
    };
  }
}

export const brandService = new BrandService();
