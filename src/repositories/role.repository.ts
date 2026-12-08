import { Permission } from '../enums/permission.enum';
import { RoleModel } from '../models/role.model';

class RoleRepository {
  public async findByName(name: string) {
    return RoleModel.findOne({ name });
  }

  public async createRole(name: string, permissions: Permission[]) {
    return RoleModel.create({ name, permissions });
  }

  public async findByPermission(permission: Permission) {
    return RoleModel.find({ permissions: permission });
  }
}

export const roleRepository = new RoleRepository();
