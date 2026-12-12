import { rolesRepository } from './roles.repository';
import { authService } from '../auth/service';

export const rolesService = {
  listRoles: () => {
    authService.requireAuth('roles.view');
    return rolesRepository.listRoles();
  },

  getRole: (id: string) => {
    authService.requireAuth('roles.view');
    return rolesRepository.getRole(id);
  },

  createRole: (data: any, permissions: string[]) => {
    authService.requireAuth('roles.manage');
    return rolesRepository.createRole(data, permissions);
  },

  updateRole: (id: string, data: any, permissions?: string[]) => {
    authService.requireAuth('roles.manage');
    
    // Prevent modifying the 'Administrator' role if needed, or by id
    const role = rolesRepository.getRole(id);
    if (!role) throw new Error('Role not found');
    if (role.name === 'Administrator' || role.name === 'admin') {
      throw new Error('Cannot modify the admin role');
    }

    return rolesRepository.updateRole(id, data, permissions);
  },

  deleteRole: (id: string) => {
    authService.requireAuth('roles.manage');
    const role = rolesRepository.getRole(id);
    if (!role) throw new Error('Role not found');
    if (role.name.toLowerCase() === 'admin' || role.name.toLowerCase() === 'administrator') {
      throw new Error('Cannot delete the admin role');
    }
    return rolesRepository.deleteRole(id);
  },

  listAvailablePermissions: () => {
    authService.requireAuth('roles.view');
    return rolesRepository.listAvailablePermissions();
  }
};
