import React, { createContext, useContext, useState, useEffect } from 'react';

export interface Session {
  userId: string;
  roleId?: string;
  roleName: string;
  permissions: string[];
  isLocked: boolean;
  token?: string;
  user?: {
    id: string;
    name: string;
    username: string;
    email: string;
    phone: string;
    jobTitle: string;
    department: string;
    role: string;
    status: string;
  };
}

interface AuthContextType {
  session: Session | null;
  setupRequired: boolean;
  isLoading: boolean;
  fatalError: string | null;
  refreshSession: () => Promise<void>;
  setSession: (session: Session | null) => void;
  setSetupRequired: (req: boolean) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [setupRequired, setSetupRequired] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [fatalError, setFatalError] = useState<string | null>(null);

  const refreshSession = async () => {
    setIsLoading(true);
    try {
      if (!window.api) {
        throw new Error('window.api is missing (Bridge failed to load)');
      }
      
      const healthRes = await window.api.system.getHealth();
      // Health endpoint returns { status, database, ... } directly OR wrapped in { success, data }
      const healthData = (healthRes as any).data || healthRes;
      if (healthData.database === 'error' || healthData.status === 'error') {
        throw new Error('Database initialization failed: ' + String(healthData.error || 'unknown'));
      }

      const setupRes = await window.api.auth.checkSetup();
      if (setupRes.success && setupRes.data) {
        setSetupRequired(true);
        setIsLoading(false);
        return;
      }

      const res = await window.api.auth.getSession();
      if (res.success && res.data) {
        setSession(res.data);
      } else {
        setSession(null);
      }
    } catch (e: any) {
      console.error(e);
      setSession(null);
      // Always coerce to string to prevent React rendering an object
      const msg = typeof e?.message === 'string' ? e.message : JSON.stringify(e);
      setFatalError(msg || 'Unknown startup error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshSession();
  }, []);

  return (
    <AuthContext.Provider value={{ session, setupRequired, isLoading, fatalError, refreshSession, setSession, setSetupRequired }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
