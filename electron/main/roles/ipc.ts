import { ipcMain } from 'electron';
import { rolesService } from './roles.service';

export function registerRolesIPC() {
  ipcMain.handle('roles:listRoles', async () => {
    return rolesService.listRoles();
  });
  
  ipcMain.handle('roles:getRole', async (_, id) => {
    return rolesService.getRole(id);
  });

  ipcMain.handle('roles:createRole', async (_, data, permissionIds) => {
    return rolesService.createRole(data, permissionIds);
  });

  ipcMain.handle('roles:updateRole', async (_, id, data, permissionIds) => {
    return rolesService.updateRole(id, data, permissionIds);
  });

  ipcMain.handle('roles:deleteRole', async (_, id) => {
    return rolesService.deleteRole(id);
  });

  ipcMain.handle('roles:listAvailablePermissions', async () => {
    return rolesService.listAvailablePermissions();
  });
}
