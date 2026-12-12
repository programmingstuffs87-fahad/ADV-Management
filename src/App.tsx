import { useState, useCallback, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import type { AppState, Page, Client, Case, Hearing, Task, Toast } from './types';
import { clients as initClients, cases as initCases, hearings as initHearings, documents as initDocs, tasks as initTasks, payments as initPayments, expenses as initExpenses, team as initTeam, notifications as initNotifs } from './data';
import Layout from './components/Layout';
import { ErrorBoundary } from './components/ErrorBoundary';
import SearchOverlay from './components/SearchOverlay';
import QuickAdd from './components/QuickAdd';
import Dashboard from './pages/Dashboard';
import Clients from './pages/Clients';
import ClientProfile from './pages/ClientProfile';
import Cases from './pages/Cases';
import CaseDetail from './pages/CaseDetail';
import Hearings from './pages/Hearings';
import CalendarPage from './pages/CalendarPage';
import Documents from './pages/Documents';
import Tasks from './pages/Tasks';
import Finance from './pages/Finance';
import AIAssistant from './pages/AIAssistant';
import Reports from './pages/Reports';
import Staff from './pages/Staff';
import StaffDetail from './pages/StaffDetail';
import Roles from './pages/Roles';
import Settings from './pages/Settings';
import AuditLogs from './pages/AuditLogs';
import Profile from './pages/Profile';
import Login from './pages/Login';
import Setup from './pages/Setup';
import LockScreen from './pages/LockScreen';
import BackupRecovery from './pages/BackupRecovery';
import Notifications from './pages/Notifications';

export default function App() {
  const { session, setupRequired, isLoading, fatalError } = useAuth();
  
  const [state, setState] = useState<AppState>({
    currentPage: 'dashboard',
    selectedClientId: null,
    selectedCaseId: null,
    
    
    
    
    
    
    
    
    notifications: [],
    sidebarCollapsed: false,
    searchOpen: false,
    quickAddOpen: false,
    toasts: [],
  });

  const navigate = useCallback((page: Page, id?: string) => {
    setState(prev => {
      let docId = prev.selectedDocId;
      let docPage = prev.selectedDocPage;
      if (page === 'documents') {
        if (id) {
          const parts = id.split('?page=');
          docId = parts[0];
          docPage = parts[1] ? parseInt(parts[1], 10) : undefined;
        } else {
          docId = null;
          docPage = undefined;
        }
      }
      
      return {
        ...prev,
        currentPage: page,
        selectedClientId: page === 'client-profile' ? (id || null) : prev.selectedClientId,
        selectedCaseId: page === 'case-detail' ? (id || null) : prev.selectedCaseId,
        selectedStaffId: page === 'staff-detail' ? (id || null) : prev.selectedStaffId,
        selectedDocId: docId,
        selectedDocPage: docPage,
      };
    });
    // Scroll to top
    setTimeout(() => { document.querySelector('main')?.scrollTo(0, 0); }, 0);
  }, []);

  const showToast = useCallback((message: string, type: Toast['type'] = 'success') => {
    const id = `toast-${Date.now()}`;
    setState(prev => ({ ...prev, toasts: [...prev.toasts, { id, message, type }] }));
    setTimeout(() => setState(prev => ({ ...prev, toasts: prev.toasts.filter(t => t.id !== id) })), 3500);
  }, []);

  const dismissToast = (id: string) => setState(prev => ({ ...prev, toasts: prev.toasts.filter(t => t.id !== id) }));

  const markNotificationRead = (id: string) => {
    window.api.notifications.markRead(id).then(res => {
      if (res.success) {
        setState(prev => ({ ...prev, notifications: prev.notifications.map(n => n.id === id ? { ...n, read: true } : n) }));
      }
    });
  };

  useEffect(() => {
    if (session) {
      const fetchNotifications = () => {
        window.api.notifications.list().then(res => {
          if (res.success) setState(prev => ({ ...prev, notifications: res.data || [] }));
        });
      };
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 60000); // poll every 60s
      return () => clearInterval(interval);
    }
  }, [session]);

  const pageProps = { 
    state, 
    onNavigate: navigate, 
    onOpenQuickAdd: () => setState(prev => ({ ...prev, quickAddOpen: true })),
    showToast
  };

  const renderPage = () => {
    let page;
    switch (state.currentPage) {
      case 'dashboard': page = <Dashboard {...pageProps} />; break;
      case 'clients': page = <Clients {...pageProps} />; break;
      case 'client-profile': page = <ClientProfile {...pageProps} clientId={state.selectedClientId || ''} />; break;
      case 'cases': page = <Cases {...pageProps} />; break;
      case 'case-detail': page = <CaseDetail {...pageProps} caseId={state.selectedCaseId || ''} />; break;
      case 'hearings': page = <Hearings {...pageProps} />; break;
      case 'calendar': page = <CalendarPage {...pageProps} />; break;
      case 'documents': page = <Documents {...pageProps} documentId={state.selectedDocId} />; break;
      case 'tasks': page = <Tasks {...pageProps} />; break;
      case 'finance': page = <Finance {...pageProps} />; break;
      case 'ai-assistant': page = <AIAssistant {...pageProps} />; break;
      case 'reports': page = <Reports {...pageProps} />; break;
      case 'staff': page = <Staff {...pageProps} />; break;
      case 'staff-detail': page = <StaffDetail {...pageProps} staffId={state.selectedStaffId || ''} />; break;
      case 'roles': page = <Roles {...pageProps} />; break;
      case 'settings': page = <Settings {...pageProps} />; break;
      case 'audit-logs': page = <AuditLogs {...pageProps} />; break;
      case 'profile': page = <Profile {...pageProps} />; break;
      case 'backup-recovery': page = <BackupRecovery {...pageProps} />; break;
      case 'notifications': page = <Notifications {...pageProps} />; break;
      default: page = <Dashboard {...pageProps} />; break;
    }
    return <ErrorBoundary key={state.currentPage}>{page}</ErrorBoundary>;
  };

  if (isLoading) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center text-gray-600">Starting Advocate Management System...</div>;
  }

  if (fatalError) {
    return (
      <div className="min-h-screen bg-red-50 flex flex-col items-center justify-center p-8">
        <div className="bg-white p-8 rounded-lg shadow-xl max-w-md w-full border border-red-100">
          <h1 className="text-2xl font-bold text-red-600 mb-4 flex items-center gap-2">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
            System Startup Failed
          </h1>
          <div className="bg-red-50 p-4 rounded text-red-800 text-sm font-mono break-words border border-red-200">
            {fatalError}
          </div>
          <p className="mt-4 text-sm text-gray-600">
            The application bridge or database failed to initialize. Please check the backend logs.
          </p>
        </div>
      </div>
    );
  }

  if (setupRequired) {
    return <Setup />;
  }

  if (!session) {
    return <Login />;
  }

  if (session.isLocked) {
    return <LockScreen />;
  }

  return (
    <Layout
      state={state}
      onNavigate={navigate}
      onToggleSidebar={() => setState(prev => ({ ...prev, sidebarCollapsed: !prev.sidebarCollapsed }))}
      onOpenSearch={() => setState(prev => ({ ...prev, searchOpen: true }))}
      onOpenQuickAdd={() => setState(prev => ({ ...prev, quickAddOpen: true }))}
      onMarkNotificationRead={markNotificationRead}
      onDismissToast={dismissToast}
    >
      {renderPage()}

      {state.searchOpen && (
        <SearchOverlay
          state={state}
          onClose={() => setState(prev => ({ ...prev, searchOpen: false }))}
          onNavigate={(page, id) => { navigate(page, id); setState(prev => ({ ...prev, searchOpen: false })); }}
        />
      )}

      {state.quickAddOpen && (
        <QuickAdd
          onClose={() => setState(prev => ({ ...prev, quickAddOpen: false }))}
          onNavigate={navigate}
          onShowToast={showToast}
        />
      )}
    </Layout>
  );
}
