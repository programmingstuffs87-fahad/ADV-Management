import { db } from '../db/index';
import { roles, permissions, rolePermissions } from '../db/schema';
import { eq, inArray } from 'drizzle-orm';
import crypto from 'node:crypto';

export const rolesRepository = {
  listRoles: () => {
    const allRoles = db.select().from(roles).all();
    
    // Fetch permissions for each role
    const results = allRoles.map(role => {
      const perms = db.select({
        key: permissions.key,
      })
      .from(rolePermissions)
      .innerJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
      .where(eq(rolePermissions.roleId, role.id))
      .all();
      
      return { ...role, permissions: perms.map(p => p.key) };
    });
    
    return results;
  },

  getRole: (id: string) => {
    const role = db.select().from(roles).where(eq(roles.id, id)).get();
    if (!role) return null;
    
    const perms = db.select({
      key: permissions.key,
    })
    .from(rolePermissions)
    .innerJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
    .where(eq(rolePermissions.roleId, role.id))
    .all();
    
    return { ...role, permissions: perms.map(p => p.key) };
  },

  createRole: (data: any, permissionKeys: string[]) => {
    const id = crypto.randomUUID();
    db.transaction((tx) => {
      tx.insert(roles).values({
        id,
        name: data.name,
        description: data.description,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }).run();

      if (permissionKeys && permissionKeys.length > 0) {
        const perms = tx.select().from(permissions).where(inArray(permissions.key, permissionKeys)).all();
        for (const perm of perms) {
          tx.insert(rolePermissions).values({
            roleId: id,
            permissionId: perm.id
          }).run();
        }
      }
    });
    return id;
  },

  updateRole: (id: string, data: any, permissionKeys?: string[]) => {
    db.transaction((tx) => {
      tx.update(roles).set({
        ...data,
        updatedAt: new Date().toISOString(),
      }).where(eq(roles.id, id)).run();

      if (permissionKeys !== undefined) {
        tx.delete(rolePermissions).where(eq(rolePermissions.roleId, id)).run();
        if (permissionKeys.length > 0) {
          const perms = tx.select().from(permissions).where(inArray(permissions.key, permissionKeys)).all();
          for (const perm of perms) {
            tx.insert(rolePermissions).values({
              roleId: id,
              permissionId: perm.id
            }).run();
          }
        }
      }
    });
    return true;
  },

  deleteRole: (id: string) => {
    db.transaction((tx) => {
      tx.delete(rolePermissions).where(eq(rolePermissions.roleId, id)).run();
      tx.delete(roles).where(eq(roles.id, id)).run();
    });
    return true;
  },

  listAvailablePermissions: () => {
    return db.select().from(permissions).all();
  }
};
