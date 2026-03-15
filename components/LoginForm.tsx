import * as React from 'react';
import { useState } from 'react';
import { BriefcaseIcon } from './icons';

interface LoginFormProps {
  onLogin: (email: string, password: string) => Promise<void>;
  onSignup: (data: { email: string; password: string; name: string; role: 'student' | 'employer' }) => Promise<void>;
  onGuest: () => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onLogin, onSignup, onGuest }) => {
  const [isSignup, setIsSignup] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'student' | 'employer'>('student');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      if (isSignup) {
        await onSignup({ email, password, name, role });
      } else {
        await onLogin(email, password);
      }
    } catch (err: any) {
      setError(err.message || "Authentication failed.");
    }
  };

  return (
    <div className="max-w-md mx-auto">
      <div className="bg-base-200 p-10 rounded-[3rem] border border-base-300 shadow-2xl">
        <div className="flex flex-col items-center mb-8">
            <div className="bg-brand-primary p-3 rounded-2xl mb-4 shadow-lg shadow-brand-primary/20">
                <BriefcaseIcon className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-3xl font-black text-content-100">{isSignup ? 'Create Account' : 'Welcome Back'}</h2>
        </div>
        
        {error && <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-2xl text-red-500 text-xs font-bold text-center italic">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignup && (
            <>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-content-200 ml-2">Full Name</label>
                <input required className="w-full bg-base-300 border border-base-100 p-3.5 rounded-2xl outline-none focus:border-brand-primary" placeholder="Enter your name" value={name} onChange={e => setName(e.target.value)} />
              </div>
              
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-content-200 ml-2 tracking-widest">Registering As</label>
                <div className="grid grid-cols-2 gap-2">
                    <button 
                        type="button" 
                        onClick={() => setRole('student')}
                        className={`py-3 rounded-xl text-xs font-black uppercase transition-all border-2 ${role === 'student' ? 'bg-brand-primary border-brand-primary text-white shadow-lg shadow-brand-primary/20' : 'bg-base-300 border-base-100 text-content-200 opacity-60'}`}
                    >
                        Student
                    </button>
                    <button 
                        type="button" 
                        onClick={() => setRole('employer')}
                        className={`py-3 rounded-xl text-xs font-black uppercase transition-all border-2 ${role === 'employer' ? 'bg-brand-primary border-brand-primary text-white shadow-lg shadow-brand-primary/20' : 'bg-base-300 border-base-100 text-content-200 opacity-60'}`}
                    >
                        Employer
                    </button>
                </div>
              </div>
            </>
          )}

          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase text-content-200 ml-2">Email</label>
            <input type="email" required className="w-full bg-base-300 border border-base-100 p-3.5 rounded-2xl outline-none focus:border-brand-primary" placeholder="name@domain.com" value={email} onChange={e => setEmail(e.target.value)} />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase text-content-200 ml-2">Password</label>
            <input type="password" required className="w-full bg-base-300 border border-base-100 p-3.5 rounded-2xl outline-none focus:border-brand-primary" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} />
          </div>

          <button className="w-full bg-brand-primary py-4 rounded-2xl font-black uppercase text-white shadow-lg shadow-brand-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all mt-4 tracking-widest">
            {isSignup ? 'Begin Journey' : 'Access Protocol'}
          </button>
        </form>

        <div className="mt-8 flex flex-col items-center gap-4">
          <button onClick={() => setIsSignup(!isSignup)} className="text-xs font-bold text-brand-secondary hover:underline">
            {isSignup ? 'Already have an account? Sign In' : "Don't have an account? Sign Up Free"}
          </button>
          <button onClick={onGuest} className="text-[10px] font-black uppercase tracking-[0.2em] text-content-200 hover:text-white transition-colors">
            Continue as Guest
          </button>
        </div>
      </div>
    </div>
  );
};