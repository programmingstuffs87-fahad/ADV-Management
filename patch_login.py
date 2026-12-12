import os

content = """import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Scale, Lock, User, ArrowRight } from 'lucide-react';

export default function Login() {
  const { setSession } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await window.api.auth.login({ username, password });
      if (res.success && res.data) {
        setSession(res.data);
      } else {
        setError(res.error || 'Authentication failed');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden font-sans selection:bg-white/20">
      
      {/* Cinematic Ambient Lighting (Liminal & Quiet) */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden flex items-center justify-center">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-zinc-800/20 rounded-full blur-[140px] opacity-70" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-blue-900/10 rounded-full blur-[120px] opacity-50" />
        {/* Subtle grid or noise could go here, but pure smooth gradient is quieter */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,#0a0a0c_100%)] opacity-80" />
      </div>

      <div className="relative z-10 sm:mx-auto sm:w-full sm:max-w-md flex flex-col items-center">
        <div className="mb-8 p-4 rounded-2xl bg-white/5 border border-white/10 shadow-2xl backdrop-blur-xl">
          <Scale className="h-8 w-8 text-zinc-300" strokeWidth={1.2} />
        </div>
        <h2 className="text-center text-3xl font-light text-zinc-100 tracking-wide font-serif">
          LexPro
        </h2>
        <p className="mt-3 text-center text-[11px] text-zinc-500 tracking-[0.2em] uppercase font-medium">
          Secure Legal Environment
        </p>
      </div>

      <div className="relative z-10 mt-10 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white/[0.02] py-10 px-6 sm:rounded-3xl sm:px-12 border border-white/5 shadow-2xl backdrop-blur-2xl">
          <form className="space-y-8" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-lg text-sm flex items-center gap-3">
                <div className="w-1 h-4 bg-red-500 rounded-full"></div>
                {error}
              </div>
            )}
            
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider mb-2">Username</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <User className="h-4 w-4 text-zinc-500" strokeWidth={1.5} />
                  </div>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    className="block w-full pl-11 pr-3 py-3 border border-white/10 rounded-xl bg-black/40 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-zinc-400 focus:border-zinc-400 sm:text-sm transition-all duration-300"
                    placeholder="Enter your credential"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider mb-2">Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-zinc-500" strokeWidth={1.5} />
                  </div>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="block w-full pl-11 pr-3 py-3 border border-white/10 rounded-xl bg-black/40 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-zinc-400 focus:border-zinc-400 sm:text-sm transition-all duration-300"
                    placeholder="••••••••"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="group w-full flex items-center justify-center gap-2 py-3.5 px-4 border border-transparent rounded-xl shadow-lg text-sm font-medium text-black bg-zinc-100 hover:bg-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#0a0a0c] focus:ring-zinc-400 disabled:opacity-50 transition-all duration-300"
              >
                {loading ? 'Authenticating...' : 'Access Portal'}
                {!loading && <ArrowRight className="w-4 h-4 text-black/60 group-hover:translate-x-1 transition-transform" />}
              </button>
            </div>
          </form>
        </div>
        
        <div className="mt-8 text-center">
          <p className="text-[10px] text-zinc-600 tracking-wider uppercase">
            &copy; {new Date().getFullYear()} LexPro Enterprise. Authorized access only.
          </p>
        </div>
      </div>
    </div>
  );
}
"""

with open('frontend/src/pages/Login.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print("Login page updated with cinematic premium style.")
