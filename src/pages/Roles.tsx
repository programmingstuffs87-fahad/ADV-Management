import { useState, useEffect } from 'react';
import { Shield, Plus, Edit2, Trash2 } from 'lucide-react';
import type { AppState, Page } from '../types';

interface Props { state: AppState; onNavigate: (page: Page, id?: string) => void; }

const PERMISSION_GROUPS: Record<string, string[]> = {
  'Cases & Hearings': ['manage_cases', 'view_cases', 'manage_hearings', 'view_hearings'],
  'Clients': ['manage_clients', 'view_clients'],
  'Documents & Tasks': ['manage_documents', 'view_documents', 'manage_tasks', 'view_tasks'],
  'Finances': ['manage_finances', 'view_finances'],
  'System & Team': ['manage_team', 'manage_roles', 'manage_settings', 'view_reports']
};

export default function Roles({ state, onNavigate }: Props) {
  const [roles, setRoles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRoles = () => {
    window.api.roles.list().then(res => {
      if (res.success) setRoles(res.data);
      setLoading(false);
    });
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  const handleCreate = async () => {
    const name = prompt('Role Name:');
    if (!name) return;
    const res = await window.api.roles.create({ name, permissions: ['view_cases'] });
    if (res.success) fetchRoles();
    else alert('Error: ' + res.error);
  };

  const handleDelete = async (id: string, name: string) => {
    if (name.toLowerCase() === 'admin') {
      alert('The admin role cannot be deleted.');
      return;
    }
    if (confirm(`Delete role ${name}?`)) {
      const res = await window.api.roles.delete(id);
      if (res.success) fetchRoles();
      else alert('Error: ' + res.error);
    }
  };

  const togglePermission = async (roleId: string, roleName: string, perm: string, currentPerms: string[]) => {
    if (roleName.toLowerCase() === 'admin') {
      alert('The admin role permissions cannot be modified.');
      return;
    }
    const newPerms = currentPerms.includes(perm) 
      ? currentPerms.filter(p => p !== perm)
      : [...currentPerms, perm];
    
    const res = await window.api.roles.update(roleId, { permissions: newPerms });
    if (res.success) fetchRoles();
    else alert('Error: ' + res.error);
  };

  if (loading) return <div style={{ padding: '28px 32px' }}>Loading roles...</div>;

  return (
    <div style={{ padding: '28px 32px' }}>
      <div style={{ marginBottom: 22, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>Roles & Permissions</h1>
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Manage user roles and system access levels</p>
        </div>
        <button onClick={handleCreate} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', background: 'var(--blue)', border: 'none', borderRadius: 7, color: 'white', cursor: 'pointer', fontSize: 13, fontWeight: 500 }}>
          <Plus size={13} /> Create Role
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {roles.map(role => (
          <div key={role.id} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Shield size={20} style={{ color: 'var(--blue)' }} />
                <h3 style={{ fontSize: 16, fontWeight: 600, color: 'var(--text)', textTransform: 'capitalize' }}>{role.name}</h3>
                {role.name.toLowerCase() === 'admin' && (
                  <span style={{ fontSize: 11, padding: '2px 8px', background: '#ef444420', color: '#ef4444', borderRadius: '6px' }}>System Protected</span>
                )}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => handleDelete(role.id, role.name)} style={{ background: 'transparent', border: '1px solid var(--border-medium)', borderRadius: 4, padding: '4px 8px', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {Object.entries(PERMISSION_GROUPS).map(([group, perms]) => (
                <div key={group}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>{group}</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12 }}>
                    {perms.map(perm => (
                      <label key={perm} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text)', cursor: 'pointer' }}>
                        <input 
                          type="checkbox" 
                          checked={role.permissions?.includes(perm) || false} 
                          onChange={() => togglePermission(role.id, role.name, perm, role.permissions || [])}
                          disabled={role.name.toLowerCase() === 'admin'}
                        />
                        {perm.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
