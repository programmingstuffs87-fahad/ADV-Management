import { useState, useEffect } from 'react';
import { User, Lock, Save } from 'lucide-react';
import type { AppState, Page } from '../types';

interface Props { state: AppState; onNavigate: (page: Page, id?: string) => void; }

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '9px 12px', background: 'var(--bg-elevated)',
  border: '1px solid var(--border-medium)', borderRadius: 7, color: 'var(--text)', fontSize: 13
};

export default function Profile({ state }: Props) {
  const [profile, setProfile] = useState({ id: '', name: '', email: '', phone: '', jobTitle: '', role: '', status: '' });
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.api.auth.getSession().then(res => {
      if (res.success && res.data?.user) {
        setProfile({
          id: res.data.user.id || '',
          name: res.data.user.name || '',
          email: res.data.user.email || '',
          phone: res.data.user.phone || '',
          jobTitle: res.data.user.jobTitle || res.data.user.role || '',
          role: res.data.user.role || '',
          status: res.data.user.status || 'active'
        });
      }
      setLoading(false);
    });
  }, []);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await window.api.auth.updateProfile({
        name: profile.name,
        email: profile.email,
        phone: profile.phone,
        jobTitle: profile.jobTitle
      });
      if (res.success) {
        alert('Profile updated successfully');
      } else {
        alert('Error: ' + (res.error || 'Failed to update profile'));
      }
    } catch (err: any) {
      alert('Error: ' + (err.message || 'Failed to update profile'));
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.new !== passwords.confirm) {
      alert("New passwords don't match");
      return;
    }
    const res = await window.api.auth.changePassword({ oldPassword: passwords.current, newPassword: passwords.new });
    if (res.success) {
      alert('Password changed successfully');
      setPasswords({ current: '', new: '', confirm: '' });
    } else {
      alert('Error: ' + res.error);
    }
  };

  if (loading) return <div style={{ padding: '28px 32px' }}>Loading...</div>;

  return (
    <div style={{ padding: '28px 32px', maxWidth: 800 }}>
      <div style={{ marginBottom: 22 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>My Profile</h1>
        <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Manage your account settings and password</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 24 }}>
        {/* Profile Info */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10 }}>
            <User size={18} style={{ color: 'var(--blue)' }} />
            <h2 style={{ fontSize: 15, fontWeight: 600, color: 'var(--text)' }}>Personal Information</h2>
          </div>
          <form onSubmit={handleUpdateProfile} style={{ padding: '20px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>Full Name</label>
                <input value={profile.name} onChange={e => setProfile({...profile, name: e.target.value})} style={inputStyle} required />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>Job Title</label>
                <input value={profile.jobTitle} onChange={e => setProfile({...profile, jobTitle: e.target.value})} style={inputStyle} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>Email</label>
                <input type="email" value={profile.email} onChange={e => setProfile({...profile, email: e.target.value})} style={inputStyle} required />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>Phone</label>
                <input value={profile.phone} onChange={e => setProfile({...profile, phone: e.target.value})} style={inputStyle} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>Role</label>
                <input value={profile.role} disabled className='form-input' style={{ ...inputStyle, opacity: 0.7, cursor: 'not-allowed', textTransform: 'capitalize' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>Status</label>
                <input value={profile.status} disabled className='form-input' style={{ ...inputStyle, opacity: 0.7, cursor: 'not-allowed', textTransform: 'capitalize' }} />
              </div>
            </div>
            <button type="submit" style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 16px', background: 'var(--blue)', border: 'none', borderRadius: 7, color: 'white', cursor: 'pointer', fontSize: 13, fontWeight: 500 }}>
              <Save size={14} /> Save Profile
            </button>
          </form>
        </div>

        {/* Change Password */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10 }}>
            <Lock size={18} style={{ color: 'var(--blue)' }} />
            <h2 style={{ fontSize: 15, fontWeight: 600, color: 'var(--text)' }}>Change Password</h2>
          </div>
          <form onSubmit={handleChangePassword} style={{ padding: '20px' }}>
            <div style={{ maxWidth: 400, display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 20 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>Current Password</label>
                <input type="password" value={passwords.current} onChange={e => setPasswords({...passwords, current: e.target.value})} style={inputStyle} required />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>New Password</label>
                <input type="password" value={passwords.new} onChange={e => setPasswords({...passwords, new: e.target.value})} style={inputStyle} required />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>Confirm New Password</label>
                <input type="password" value={passwords.confirm} onChange={e => setPasswords({...passwords, confirm: e.target.value})} style={inputStyle} required />
              </div>
            </div>
            <button type="submit" style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 16px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 7, color: 'var(--text)', cursor: 'pointer', fontSize: 13, fontWeight: 500 }}>
              <Lock size={14} /> Update Password
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
