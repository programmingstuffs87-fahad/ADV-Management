import { useState, useEffect } from 'react';
import { User, Mail, Phone, Calendar, Briefcase, Activity, CheckSquare, AlertCircle, ArrowLeft } from 'lucide-react';
import type { AppState, Page, TeamMember } from '../types';

interface Props { state: AppState; onNavigate: (page: Page, id?: string) => void; staffId: string; }

export default function StaffDetail({ state, onNavigate, staffId }: Props) {
  const [member, setMember] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (staffId) {
      window.api.team.get(staffId).then(res => {
        if (res.success) {
          setMember(res.data);
        }
        setLoading(false);
      });
    }
  }, [staffId]);

  if (loading) {
    return <div style={{ padding: '28px 32px' }}>Loading staff details...</div>;
  }

  if (!member) {
    return (
      <div style={{ padding: '28px 32px' }}>
        <button onClick={() => onNavigate('team')} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 7, cursor: 'pointer', marginBottom: 20 }}>
          <ArrowLeft size={16} /> Back to Team
        </button>
        <p>Staff member not found.</p>
      </div>
    );
  }

  const roleColor: Record<string, string> = {
    admin: '#ef4444', advocate: '#3b82f6', associate: '#7c3aed',
    clerk: '#10b981', accountant: '#f59e0b'
  };

  const color = roleColor[member.role] || '#3b82f6';

  return (
    <div style={{ padding: '28px 32px' }}>
      <button onClick={() => onNavigate('team')} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 7, cursor: 'pointer', marginBottom: 20 }}>
        <ArrowLeft size={16} /> Back to Team
      </button>

      <div style={{ display: 'flex', gap: 24 }}>
        {/* Profile Card */}
        <div style={{ flex: '0 0 300px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', padding: 24, textAlign: 'center' }}>
          <div style={{ width: 80, height: 80, borderRadius: '50%', background: color + '20', color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 700, margin: '0 auto 16px' }}>
            {member.name.substring(0, 2).toUpperCase()}
          </div>
          <h2 style={{ fontSize: 18, fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>{member.name}</h2>
          <div style={{ fontSize: 13, padding: '4px 10px', borderRadius: '6px', background: color + '15', color, display: 'inline-block', textTransform: 'capitalize', fontWeight: 500, marginBottom: 20 }}>
            {member.role}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, textAlign: 'left', marginTop: 10, borderTop: '1px solid var(--border)', paddingTop: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: 'var(--text-muted)' }}>
              <Mail size={16} /> {member.email || 'No email'}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: 'var(--text-muted)' }}>
              <Phone size={16} /> {member.phone || 'No phone'}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: 'var(--text-muted)' }}>
              <Calendar size={16} /> Joined: {new Date(member.joinedAt).toLocaleDateString()}
            </div>
          </div>
        </div>

        {/* Workload */}
        <div style={{ flex: 1 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, color: 'var(--text)', marginBottom: 16 }}>Current Workload</h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', padding: 20, display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 48, height: 48, borderRadius: '6px', background: 'var(--blue-subtle)', color: 'var(--blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Briefcase size={24} />
              </div>
              <div>
                <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)', fontFamily: 'var(--font-mono)' }}>{member.assignedCases || member.activeCases || 0}</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Assigned Cases</div>
              </div>
            </div>

            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', padding: 20, display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 48, height: 48, borderRadius: '6px', background: '#10b98120', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CheckSquare size={24} />
              </div>
              <div>
                <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)', fontFamily: 'var(--font-mono)' }}>{member.openTasks || member.tasks || 0}</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Open Tasks</div>
              </div>
            </div>

            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', padding: 20, display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 48, height: 48, borderRadius: '6px', background: '#ef444420', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <AlertCircle size={24} />
              </div>
              <div>
                <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)', fontFamily: 'var(--font-mono)' }}>{member.upcomingHearings || 0}</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Upcoming Hearings</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
