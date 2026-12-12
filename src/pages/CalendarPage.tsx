import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Scale, Clock, CheckSquare, Plus, Calendar as CalendarIcon, User, Building, AlertCircle, FileText } from 'lucide-react';
import type { Page } from '../types';

interface Props {
  state: any;
  onNavigate: (page: Page, id?: string) => void;
}

import CreateHearingModal from '../components/CreateHearingModal';

export default function CalendarPage({ state, onNavigate }: Props) {
  const [showModal, setShowModal] = useState(false);
  // Use real current date, not mock
  const realToday = new Date();
  const [currentDate, setCurrentDate] = useState(new Date(realToday.getFullYear(), realToday.getMonth(), 1));
  const [selectedDay, setSelectedDay] = useState<number | null>(realToday.getDate());
  
  const [hearings, setHearings] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const fetchMonthData = useCallback(async () => {
    setLoading(true);
    // Calculate start and end of the month
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    
    // Convert to YYYY-MM-DD
    const pad = (n: number) => n.toString().padStart(2, '0');
    const dateFrom = `${firstDay.getFullYear()}-${pad(firstDay.getMonth() + 1)}-01`;
    const dateTo = `${lastDay.getFullYear()}-${pad(lastDay.getMonth() + 1)}-${pad(lastDay.getDate())}`;

    try {
      // Assuming tasks has a list with date filters, if not we will fetch all or handle appropriately
      const [hRes, tRes] = await Promise.all([
        (window as any).api.hearings.list({ dateFrom, dateTo, limit: 1000 }),
        (window as any).api.tasks.list ? (window as any).api.tasks.list() : { success: true, data: [] }
      ]);
      
      if (hRes && hRes.data) {
        setHearings(Array.isArray(hRes.data) ? hRes.data : []);
      }
      if (tRes && tRes.success && tRes.data) {
        // Filter tasks to this month
        const monthlyTasks = tRes.data.filter((t: any) => t.dueDate && t.dueDate >= dateFrom && t.dueDate <= dateTo);
        setTasks(monthlyTasks);
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }, [year, month]);

  useEffect(() => {
    fetchMonthData();
  }, [fetchMonthData]);

  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
    setSelectedDay(null);
  };
  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
    setSelectedDay(null);
  };
  const goToToday = () => {
    setCurrentDate(new Date(realToday.getFullYear(), realToday.getMonth(), 1));
    setSelectedDay(realToday.getDate());
  };

  const isToday = (d: number) => year === realToday.getFullYear() && month === realToday.getMonth() && d === realToday.getDate();

  const padStr = (n: number) => n.toString().padStart(2, '0');
  
  const hearingsOnDay = (d: number) => {
    const dateStr = `${year}-${padStr(month + 1)}-${padStr(d)}`;
    return hearings.filter(h => h.hearingDate === dateStr);
  };

  const tasksOnDay = (d: number) => {
    const dateStr = `${year}-${padStr(month + 1)}-${padStr(d)}`;
    return tasks.filter(t => t.dueDate && t.dueDate.startsWith(dateStr));
  };

  const selectedHearings = selectedDay ? hearingsOnDay(selectedDay) : [];
  const selectedTasks = selectedDay ? tasksOnDay(selectedDay) : [];

  return (
    <div style={{ display: 'flex', height: '100%', overflow: 'hidden' }}>
      {/* Calendar Main */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '24px 32px', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700, color: 'var(--text)', marginBottom: 4 }}>Calendar</h1>
            <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>Schedule and track hearings, appointments, and deadlines</p>
          </div>
          <button style={{ padding: '8px 16px', background: 'var(--blue)', border: 'none', borderRadius: 7, color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 500 }} onClick={() => setShowModal(true)}>
            <Plus size={14} /> Schedule Hearing
          </button>
        </div>

        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', overflow: 'hidden' }}>
          {/* Calendar Header Nav */}
          <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2 style={{ fontSize: 18, fontWeight: 600 }}>{currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button onClick={prevMonth} style={{ width: 32, height: 32, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elevated)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><ChevronLeft size={16} /></button>
              <button onClick={goToToday} style={{ padding: '0 16px', height: 32, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elevated)', cursor: 'pointer', fontSize: 13, fontWeight: 500 }}>Today</button>
              <button onClick={nextMonth} style={{ width: 32, height: 32, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elevated)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><ChevronRight size={16} /></button>
            </div>
          </div>

          {loading ? (
            <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading events...</div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 1, background: 'var(--border)' }}>
              {/* Day Headers */}
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} style={{ background: 'var(--bg-elevated)', padding: '12px', textAlign: 'center', fontSize: 12, fontWeight: 600, color: 'var(--text-muted)' }}>{day}</div>
              ))}
              
              {/* Previous month overflow days */}
              {Array.from({ length: firstDayOfWeek }).map((_, i) => {
                const prevDaysInMonth = new Date(year, month, 0).getDate();
                const d = prevDaysInMonth - firstDayOfWeek + i + 1;
                return (
                  <div key={`prev-${i}`} style={{ background: 'var(--bg-card)', minHeight: 110, opacity: 0.5, padding: 8 }}>
                    <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 8, textAlign: 'center', width: 28 }}>{d}</div>
                  </div>
                );
              })}
              
              {/* Calendar Days */}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const dayNum = i + 1;
                const active = selectedDay === dayNum;
                const dHearings = hearingsOnDay(dayNum);
                const dTasks = tasksOnDay(dayNum);
                
                return (
                  <div 
                    key={dayNum} 
                    onClick={() => setSelectedDay(dayNum)}
                    style={{ 
                      background: active ? 'var(--blue-subtle)' : 'var(--bg-card)', 
                      minHeight: 110, padding: 8, cursor: 'pointer', transition: 'background 0.2s',
                      position: 'relative',
                      overflow: 'hidden'
                    }}
                  >
                    <div style={{ 
                      width: 28, height: 28, borderRadius: 14, 
                      background: isToday(dayNum) ? 'var(--blue)' : 'transparent', 
                      color: isToday(dayNum) ? 'white' : active ? 'var(--blue)' : 'var(--text)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 13, fontWeight: isToday(dayNum) ? 600 : 500, marginBottom: 8
                    }}>
                      {dayNum}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {dHearings.map((h, hi) => (
                        <div key={`h-${hi}`} style={{ fontSize: 10, background: 'var(--blue-light)', color: 'white', padding: '3px 6px', borderRadius: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {h.hearingTime ? h.hearingTime + ' ' : ''}{h.caseNumber}
                        </div>
                      ))}
                      {dTasks.slice(0, 2).map((t, ti) => (
                        <div key={`t-${ti}`} style={{ fontSize: 10, background: 'var(--amber)', color: 'white', padding: '3px 6px', borderRadius: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          Task: {t.title}
                        </div>
                      ))}
                      {dTasks.length > 2 && <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>+{dTasks.length - 2} more</div>}
                    </div>
                  </div>
                );
              })}
              
              {/* Next month overflow days */}
              {Array.from({ length: (7 - ((firstDayOfWeek + daysInMonth) % 7)) % 7 }).map((_, i) => (
                <div key={`next-${i}`} style={{ background: 'var(--bg-card)', minHeight: 110, opacity: 0.5, padding: 8 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 8, textAlign: 'center', width: 28 }}>{i + 1}</div>
                </div>
              ))}

              </div>
          )}
        </div>
      </div>

      {/* Right Sidebar - Daily Agenda */}
      <div style={{ width: 340, background: 'var(--bg-elevated)', borderLeft: '1px solid var(--border)', overflowY: 'auto' }}>
        {selectedDay ? (
          <div style={{ padding: 24 }}>
            <h3 style={{ fontSize: 18, fontWeight: 600, color: 'var(--text)', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 8 }}>
              {new Date(year, month, selectedDay).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
              {isToday(selectedDay) && <span style={{ fontSize: 10, background: 'var(--blue)', color: 'white', padding: '2px 8px', borderRadius: '6px' }}>TODAY</span>}
            </h3>

            <div style={{ marginBottom: 32 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <h4 style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Hearings ({selectedHearings.length})</h4>
              </div>
              
              {selectedHearings.length === 0 ? (
                <div style={{ fontSize: 13, color: 'var(--text-faint)', padding: '16px 0' }}>No hearings scheduled.</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {selectedHearings.map(h => (
                    <div key={h.id} style={{ background: 'var(--bg-card)', border: '1px solid var(--border-medium)', borderRadius: '6px', padding: 16, cursor: 'pointer' }} onClick={() => onNavigate('case-detail', h.caseId)}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--blue)', fontSize: 12, fontWeight: 600 }}>
                          <Scale size={14} /> {h.hearingTime || 'Time TBD'}
                        </div>
                        <span style={{ fontSize: 10, background: h.status === 'completed' ? 'var(--green-subtle)' : 'var(--blue-subtle)', color: h.status === 'completed' ? 'var(--green)' : 'var(--blue)', padding: '2px 6px', borderRadius: 4, textTransform: 'uppercase' }}>
                          {h.status}
                        </span>
                      </div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>{h.caseTitle}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}><FileText size={12} /> {h.caseNumber}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}><Building size={12} /> {h.court || 'No Court Assigned'}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <h4 style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Tasks ({selectedTasks.length})</h4>
              </div>
              
              {selectedTasks.length === 0 ? (
                <div style={{ fontSize: 13, color: 'var(--text-faint)', padding: '16px 0' }}>No tasks due.</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {selectedTasks.map(t => (
                    <div key={t.id} style={{ background: 'var(--bg-card)', border: '1px solid var(--border-medium)', borderRadius: '6px', padding: 12, display: 'flex', gap: 12 }}>
                      <div style={{ color: t.status === 'completed' ? 'var(--green)' : 'var(--border-medium)', marginTop: 2 }}>
                        <CheckSquare size={16} />
                      </div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 500, color: t.status === 'completed' ? 'var(--text-muted)' : 'var(--text)', textDecoration: t.status === 'completed' ? 'line-through' : 'none', marginBottom: 4 }}>{t.title}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-faint)' }}>{t.priority} priority</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        ) : (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
            <CalendarIcon size={24} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
            <div style={{ fontSize: 13 }}>Select a date to view agenda</div>
          </div>
        )}
      </div>

      {showModal && <CreateHearingModal onClose={() => setShowModal(false)} onSave={() => { setShowModal(false); fetchMonthData(); }} />}
    </div>
  );
}
