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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSignup) await onSignup({ email, password, name, role });
    else await onLogin(email, password);
  };

  return (
    <div className="max-w-md mx-auto bg-base-200 p-8 rounded-[2.5rem] border border-base-300 shadow-2xl">
      <h2 className="text-3xl font-black mb-6 text-center text-content-100">{isSignup ? 'Register' : 'Sign In'}</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        {isSignup && (
          <>
            <input required placeholder="Name" className="w-full bg-base-300 border border-base-100 p-3 rounded-2xl" value={name} onChange={e => setName(e.target.value)} />
            <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setRole('student')} className={`py-2 rounded-xl text-xs font-bold border ${role === 'student' ? 'bg-brand-primary text-white' : 'bg-base-300'}`}>Student</button>
                <button type="button" onClick={() => setRole('employer')} className={`py-2 rounded-xl text-xs font-bold border ${role === 'employer' ? 'bg-brand-primary text-white' : 'bg-base-300'}`}>Employer</button>
            </div>
          </>
        )}
        <input type="email" required placeholder="Email" className="w-full bg-base-300 border border-base-100 p-3 rounded-2xl" value={email} onChange={e => setEmail(e.target.value)} />
        <input type="password" required placeholder="Password" className="w-full bg-base-300 border border-base-100 p-3 rounded-2xl" value={password} onChange={e => setPassword(e.target.value)} />
        <button className="w-full bg-brand-primary py-4 rounded-2xl font-black uppercase text-white">Continue</button>
      </form>
      <div className="mt-8 flex justify-between text-xs font-bold">
        <button onClick={() => setIsSignup(!isSignup)} className="text-brand-secondary">{isSignup ? 'Login' : 'Signup'}</button>
        <button onClick={onGuest} className="text-content-200">Public View</button>
      </div>
    </div>
  );
};