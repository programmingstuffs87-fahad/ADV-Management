import { useState, useEffect } from 'react';
import { Users, Briefcase, CheckSquare, Shield, Plus, Search, Filter, Edit2, X, AlertCircle } from 'lucide-react';
import type { AppState, Page, StaffMember } from '../types';

interface Props { state: AppState; onNavigate: (page: Page, id?: string) => void; }

const roleColor: Record<string, string> = {
  admin: '#ef4444', advocate: '#3b82f6', associate: '#7c3aed',
  clerk: '#10b981', accountant: '#f59e0b'
};

const PERMISSIONS: Record<string, string[]> = {
  admin: ['Manage all cases','Manage all clients','All financial access','Team management','System settings','All reports'],
  advocate: ['Manage own cases','Manage own clients','View financials','Upload documents','Manage hearings','View reports'],
  associate: ['View cases','Manage assigned tasks','Upload documents','View hearings','Basic reports'],
  clerk: ['View cases','Manage documents','Update hearings','Create tasks','Basic reports'],
  accountant: ['View payments','Create invoices','Record expenses','Financial reports','Billing management'],
};

export default function Staff({ state, onNavigate }: Props) {
  const [team, setTeam] = useState<StaffMember[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: '', username: '', email: '', password: '', roleId: '', status: 'active' });

  const fetchTeam = (currentPage = 1) => {
    // @ts-ignore
    window.api.team.list({ page: currentPage, limit: 10 }).then(res => {
      if (res.success) {
        if (res.data && Array.isArray(res.data.data)) {
          setTeam(res.data.data);
          setPage(res.data.page || 1);
          setTotalPages(res.data.totalPages || 1);
        } else {
          setTeam(res.data || []);
        }
      }
    });
  };

  const fetchRoles = () => {
    if (window.api.roles) {
      window.api.roles.list().then(res => {
        if (res.success) setRoles(res.data || []);
      });
    } else if (window.api.team.roles) {
      window.api.team.roles().then(res => {
        if (res.success) setRoles(res.data || []);
      });
    }
  };

  useEffect(() => {
    fetchTeam();
    fetchRoles();
  }, []);

  const handleOpenModal = (member?: StaffMember) => {
    if (member) {
      setEditId(member.id);
      setFormData({
        name: member.name,
        username: member.email, // using email as username for edit
        email: member.email,
        password: '',
        roleId: roles.find(r => r.name?.toLowerCase() === member.role?.toLowerCase())?.id || '',
        status: member.status
      });
    } else {
      setEditId(null);
      setFormData({ name: '', username: '', email: '', password: '', roleId: roles[0]?.id || '', status: 'active' });
    }
    setModalOpen(true);
  };

  const handleSaveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editId) {
      const { password, ...updateData } = formData;
      const res = await window.api.team.update(editId, password ? formData : updateData);
      if (res.success) {
        fetchTeam();
        setModalOpen(false);
      } else {
        alert('Error: ' + res.error);
      }
    } else {
      const res = await window.api.team.create(formData);
      if (res.success) {
        fetchTeam();
        setModalOpen(false);
      } else {
        alert('Error: ' + res.error);
      }
    }
  };

  const handleDeactivate = async (id: string, currentStatus: string) => {
    if (currentStatus === 'active') {
      if (confirm('Are you sure you want to deactivate this user?')) {
        const res = await window.api.team.deactivate(id);
        if (res.success) fetchTeam();
        else alert('Error: ' + res.error);
      }
    } else {
      if (confirm('Reactivate this user?')) {
        const res = await window.api.team.update(id, { status: 'active' });
        if (res.success) fetchTeam();
        else alert('Error: ' + res.error);
      }
    }
  };

  const filteredTeam = team.filter(m => {
    const matchSearch = (m.name && m.name.toLowerCase().includes(search.toLowerCase())) || (m.email && m.email.toLowerCase().includes(search.toLowerCase()));
    const matchRole = filterRole ? (m.role || '').toLowerCase() === filterRole.toLowerCase() : true;
    const matchStatus = filterStatus ? m.status === filterStatus : true;
    return matchSearch && matchRole && matchStatus;
  });

  const avatarColor = (id: string) => { const colors = ['#3b82f6','#7c3aed','#10b981','#f59e0b','#06b6d4','#ec4899','#ef4444']; return colors[id.charCodeAt(1) % colors.length]; };
  const initials = (name: string) => name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div style={{ padding: '28px 32px' }}>
      <div style={{ marginBottom: 22, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>Team</h1>
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Manage team members, roles and permissions</p>
        </div>
        <button onClick={() => handleOpenModal()} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', background: 'var(--blue)', border: 'none', borderRadius: 7, color: 'white', cursor: 'pointer', fontSize: 13, fontWeight: 500 }}>
          <Plus size={13} /> Add Member
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 14, marginBottom: 22 }}>
        {roles.map(r => {
          const roleName = r.name?.toLowerCase() || '';
          const count = team.filter(m => (m.role || '').toLowerCase() === roleName).length;
          const color = roleColor[roleName] || '#3b82f6';
          return (
            <div key={r.id || roleName} style={{ background: 'var(--bg-card)', border: `1px solid ${color}30`, borderRadius: 9, padding: '16px 18px' }}>
              <div style={{ fontSize: 20, fontWeight: 700, color: color, fontFamily: 'var(--font-mono)' }}>{count}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3, textTransform: 'capitalize' }}>{r.name}{count !== 1 ? 's' : ''}</div>
            </div>
          );
        })}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 18 }}>
        {/* Team table */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', overflow: 'hidden' }}>
          <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', display: 'flex', gap: 12 }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input 
                placeholder="Search members..." 
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{ width: '100%', padding: '6px 12px 6px 30px', background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)', borderRadius: 6, fontSize: 13 }}
              />
            </div>
            <select value={filterRole} onChange={e => setFilterRole(e.target.value)} style={{ padding: '6px 12px', background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)', borderRadius: 6, fontSize: 13 }}>
              <option value="">All Roles</option>
              <option value="admin">Admin</option>
              <option value="advocate">Advocate</option>
              <option value="associate">Associate</option>
              <option value="clerk">Clerk</option>
              <option value="accountant">Accountant</option>
            </select>
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} style={{ padding: '6px 12px', background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)', borderRadius: 6, fontSize: 13 }}>
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="away">Away</option>
            </select>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr className='table-tr' style={{ borderBottom: '1px solid var(--border)' }}>
                {['Member','Role','Active Cases','Tasks','Status','Actions'].map(h => (
                  <th key={h} style={{ padding: '10px 18px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--text-faint)', letterSpacing: 0.5, textTransform: 'uppercase' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredTeam.map(m => {
                const color = avatarColor(m.id);
                return (
                  <tr key={m.id} style={{ borderBottom: '1px solid var(--border)' }}
                    onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--bg-elevated)'}
                    onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
                  >
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }} onClick={() => onNavigate('staff-detail', m.id)}>
                        <div style={{ width: 34, height: 34, borderRadius: '50%', background: color + '25', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color, flexShrink: 0 }}>{initials(m.name)}</div>
                        <div>
                          <div style={{ fontWeight: 500, color: 'var(--blue)', fontSize: 13, marginBottom: 2 }}>{m.name}</div>
                          <div style={{ color: 'var(--text-muted)', fontSize: 11 }}>{m.email}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <span style={{ fontSize: 11, padding: '3px 10px', borderRadius: '6px', background: roleColor[m.role] + '20', color: roleColor[m.role], textTransform: 'capitalize', fontWeight: 500 }}>{m.role}</span>
                    </td>
                    <td style={{ padding: '13px 18px', fontSize: 14, fontWeight: 600, color: 'var(--text)', fontFamily: 'var(--font-mono)' }}>{m.activeCases}</td>
                    <td style={{ padding: '13px 18px', fontSize: 14, fontWeight: 600, color: 'var(--text)', fontFamily: 'var(--font-mono)' }}>{m.tasks}</td>
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <div style={{ width: 6, height: 6, borderRadius: '50%', background: m.status === 'active' ? 'var(--green)' : m.status === 'away' ? 'var(--amber)' : 'var(--text-faint)' }} />
                        <span style={{ fontSize: 12, color: m.status === 'active' ? 'var(--green)' : m.status === 'away' ? 'var(--amber)' : 'var(--text-muted)', textTransform: 'capitalize' }}>{m.status}</span>
                      </div>
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button onClick={() => handleOpenModal(m)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><Edit2 size={14} /></button>
                        <button 
                          onClick={() => handleDeactivate(m.id, m.status)}
                          style={{ background: 'transparent', border: '1px solid var(--border-medium)', borderRadius: 4, padding: '4px 8px', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 11 }}>
                          {m.status === 'active' ? 'Deactivate' : 'Reactivate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          
          {totalPages > 1 && (
            <div style={{ padding: '12px 18px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button 
                onClick={() => fetchTeam(page - 1)} 
                disabled={page <= 1}
                style={{ padding: '6px 12px', background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)', borderRadius: 6, cursor: page <= 1 ? 'not-allowed' : 'pointer' }}
              >
                Previous
              </button>
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Page {page} of {totalPages}</span>
              <button 
                onClick={() => fetchTeam(page + 1)} 
                disabled={page >= totalPages}
                style={{ padding: '6px 12px', background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)', borderRadius: 6, cursor: page >= totalPages ? 'not-allowed' : 'pointer' }}
              >
                Next
              </button>
            </div>
          )}
        </div>

        {/* Permissions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {roles.map(role => {
            const rName = role.name?.toLowerCase() || '';
            const color = roleColor[rName] || 'var(--blue)';
            const perms = role.permissions || PERMISSIONS[rName] || [];
            return (
              <div key={role.id || rName} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', overflow: 'hidden' }}>
                <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Shield size={14} style={{ color }} />
                  <span style={{ fontWeight: 600, fontSize: 13, color: 'var(--text)', textTransform: 'capitalize' }}>{role.name}</span>
                </div>
                <div style={{ padding: '12px 16px' }}>
                  {perms.map((perm: string, i: number) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                      <div style={{ width: 4, height: 4, borderRadius: '50%', background: color, flexShrink: 0 }} />
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{perm.replace(/_/g, ' ')}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {modalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: 'var(--bg-card)', width: 400, borderRadius: '6px', overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.4)' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: 16, fontWeight: 600, color: 'var(--text)' }}>{editId ? 'Edit Team Member' : 'Add Team Member'}</h2>
              <button onClick={() => setModalOpen(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={18} /></button>
            </div>
            <form onSubmit={handleSaveMember} style={{ padding: 20 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>Full Name</label>
                  <input value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required style={{ width: '100%', padding: '8px 12px', background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)', borderRadius: 6, fontSize: 13 }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>Email / Username</label>
                  <input value={formData.username} onChange={e => setFormData({...formData, username: e.target.value, email: e.target.value})} required style={{ width: '100%', padding: '8px 12px', background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)', borderRadius: 6, fontSize: 13 }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>{editId ? 'New Password (Optional)' : 'Password'}</label>
                  <input type="password" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} required={!editId} style={{ width: '100%', padding: '8px 12px', background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)', borderRadius: 6, fontSize: 13 }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>Role</label>
                  <select value={formData.roleId} onChange={e => setFormData({...formData, roleId: e.target.value})} style={{ width: '100%', padding: '8px 12px', background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)', borderRadius: 6, fontSize: 13 }}>
                    {roles.map(r => (
                      <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>Status</label>
                  <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} style={{ width: '100%', padding: '8px 12px', background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)', borderRadius: 6, fontSize: 13 }}>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="away">Away</option>
                  </select>
                </div>
              </div>
              <div style={{ marginTop: 24, display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setModalOpen(false)} style={{ padding: '8px 16px', background: 'transparent', border: '1px solid var(--border-medium)', borderRadius: 6, color: 'var(--text-muted)', cursor: 'pointer', fontSize: 13 }}>Cancel</button>
                <button type="submit" style={{ padding: '8px 16px', background: 'var(--blue)', border: 'none', borderRadius: 6, color: 'white', cursor: 'pointer', fontSize: 13, fontWeight: 500 }}>{editId ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
