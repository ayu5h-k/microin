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
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'student' | 'employer'>('student');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      if (isSignup) {
        // FIXED: Using 'password' instead of 'pass' to match backend requirements
        await onSignup({ email, password, name, role });
      } else {
        await onLogin(email, password);
      }
    } catch (err) {
      alert(isSignup ? "Signup failed. Try a different email." : "Invalid credentials.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto">
      {/* Brand Header */}
      <div className="flex flex-col items-center mb-8">
        <div className="bg-brand-primary p-3 rounded-2xl mb-4 shadow-lg shadow-brand-primary/20">
          <BriefcaseIcon className="h-10 w-10 text-white" />
        </div>
        <h1 className="text-3xl font-black text-content-100 tracking-tight">MICROIN</h1>
        <p className="text-content-200 text-sm font-medium tracking-wide uppercase">
          Skill Verification Protocol
        </p>
      </div>

      <div className="bg-base-200 p-8 rounded-[2.5rem] shadow-2xl border border-base-300">
        <h2 className="text-2xl font-bold mb-6 text-center text-content-100">
          {isSignup ? 'Create Account' : 'Welcome Back'}
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignup && (
            <>
              <div>
                <label className="block text-[10px] font-black text-content-200 uppercase mb-1 ml-1 tracking-widest">Full Name</label>
                <input 
                  type="text" required
                  placeholder="e.g. Alex Johnson" 
                  className="w-full bg-base-300 border border-base-100 focus:border-brand-primary outline-none p-3.5 rounded-2xl transition-all text-content-100" 
                  value={name}
                  onChange={e => setName(e.target.value)} 
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-content-200 uppercase mb-1 ml-1 tracking-widest">Role Selection</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('student')}
                    className={`py-3 rounded-xl text-xs font-bold border transition-all ${role === 'student' ? 'bg-brand-primary border-brand-primary text-white' : 'bg-base-300 border-base-100 text-content-200'}`}
                  >
                    Student
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('employer')}
                    className={`py-3 rounded-xl text-xs font-bold border transition-all ${role === 'employer' ? 'bg-brand-primary border-brand-primary text-white' : 'bg-base-300 border-base-100 text-content-200'}`}
                  >
                    Employer
                  </button>
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-[10px] font-black text-content-200 uppercase mb-1 ml-1 tracking-widest">Email Address</label>
            <input 
              type="email" required
              placeholder="name@provider.com" 
              className="w-full bg-base-300 border border-base-100 focus:border-brand-primary outline-none p-3.5 rounded-2xl transition-all text-content-100" 
              value={email}
              onChange={e => setEmail(e.target.value)} 
            />
          </div>

          <div>
            <label className="block text-[10px] font-black text-content-200 uppercase mb-1 ml-1 tracking-widest">Security Password</label>
            <input 
              type="password" required
              placeholder="••••••••" 
              className="w-full bg-base-300 border border-base-100 focus:border-brand-primary outline-none p-3.5 rounded-2xl transition-all text-content-100" 
              value={password}
              onChange={e => setPassword(e.target.value)} 
            />
          </div>

          <button 
            type="submit"
            disabled={isLoading}
            className={`w-full bg-brand-primary py-4 rounded-2xl font-black text-white shadow-lg shadow-brand-primary/30 hover:bg-brand-secondary transition-all transform hover:scale-[1.02] active:scale-[0.98] mt-4 uppercase tracking-tighter ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {isLoading ? 'Authenticating...' : (isSignup ? 'Complete Registration' : 'Enter Dashboard')}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-base-100 space-y-4 text-center">
          <button 
            type="button"
            onClick={() => setIsSignup(!isSignup)} 
            className="text-sm font-bold text-brand-secondary hover:text-brand-primary transition-colors"
          >
            {isSignup ? 'Already have an account? Sign In' : "Don't have an account? Create one"}
          </button>

          <button 
            type="button"
            onClick={onGuest} 
            className="block w-full text-xs font-black uppercase tracking-widest text-content-200 hover:text-white transition-colors"
          >
            Browse as Guest
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;