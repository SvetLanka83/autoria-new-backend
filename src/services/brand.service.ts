import { ApiError } from '../errors/api-error';
import { brandRepository } from '../repositories/brand.repository';
import type { IBrand } from '../models/brand.model';
import { emailService } from './email.service';

class BrandService {
  private formatBrand(brand: IBrand) {
    return {
      id: brand._id.toString(),
      name: brand.name,
      country: brand.country,
    };
  }

  public async createBrand(name: string, country?: string) {
    const existingBrand = await brandRepository.findBrandByName(name);

    if (existingBrand) {
      throw ApiError.badRequest('Brand with this name already exists');
    }

    const brand = await brandRepository.createBrand({
      name,
      country,
    });

    return {
      success: true,
      data: this.formatBrand(brand),
    };
  }

  public async getAllBrands() {
    const brands = await brandRepository.getAllBrands();

    return {
      success: true,
      data: brands.map((brand) => this.formatBrand(brand)),
    };
  }

  public async createCarModel(brandId: string, name: string) {
    const brand = await brandRepository.findBrandById(brandId);

    if (!brand) {
      throw ApiError.notFound('Brand not found');
    }

    const existingModel = await brandRepository.findCarModelByName(
      brandId,
      name,
    );

    if (existingModel) {
      throw ApiError.badRequest(
        'Car model with this name already exists for this brand',
      );
    }

    const model = await brandRepository.createCarModel({
      brandId,
      name,
    });

    return {
      success: true,
      data: {
        id: model._id.toString(),
        name: model.name,
        brandId,
      },
    };
  }

  public async getModelsByBrand(brandId: string) {
    const brand = await brandRepository.findBrandById(brandId);

    if (!brand) {
      throw ApiError.notFound('Brand not found');
    }

    const models = await brandRepository.getModelsByBrand(brandId);

    return {
      success: true,
      data: models.map((model) => ({
        id: model._id.toString(),
        name: model.name,
        brandId,
      })),
    };
  }

  // Missing brands and models are requested by email, not added automatically.
  public async requestMissingBrand(params: {
    name: string;
    comment?: string;
    userId: string;
  }) {
    const { name, comment, userId } = params;

    const existingBrand = await brandRepository.findBrandByName(name);

    if (existingBrand) {
      throw ApiError.badRequest('Brand with this name already exists');
    }

    await emailService.sendMissingBrandEmail(name, comment, userId);

    return {
      success: true,
      data: {
        message: 'Brand request sent successfully',
      },
    };
  }

  public async requestMissingModel(params: {
    brandId: string;
    name: string;
    comment?: string;
    userId: string;
  }) {
    const { brandId, name, comment, userId } = params;

    const brand = await brandRepository.findBrandById(brandId);

    if (!brand) {
      throw ApiError.notFound('Brand not found');
    }

    const existingModel = await brandRepository.findCarModelByName(
      brandId,
      name,
    );

    if (existingModel) {
      throw ApiError.badRequest(
        'Car model with this name already exists for this brand',
      );
    }

    await emailService.sendMissingModelEmail(brand.name, name, comment, userId);

    return {
      success: true,
      data: {
        message: 'Car model request sent successfully',
      },
    };
  }
}

export const brandService = new BrandService();
