import * as React from 'react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useAccount } from 'wagmi';
import type { Task, User } from '../types';

const TaskCard: React.FC<{ task: Task, user: User | null, onApply: (id: string) => void, onSubmitWork: (id: string, link: string) => void }> = ({ task, user, onApply, onSubmitWork }) => {
  const [link, setLink] = React.useState('');
  const { isConnected } = useAccount();
  const isStudent = user?.role === 'student';

  return (
    <div className="bg-[#1E293B] rounded-[2.5rem] border border-slate-700 p-8 flex flex-col justify-between shadow-2xl transition-all hover:border-brand-primary/50 relative overflow-hidden group">
      <div>
        <h3 className="text-xl font-black text-white leading-tight mb-1">{task.title}</h3>
        <p className="text-[10px] uppercase font-black text-brand-primary mb-4 tracking-widest">{task.company}</p>
        <div className="mb-6">
            <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded border ${task.paymentStatus === 'Escrowed' ? 'border-green-400 text-green-400 bg-green-400/5' : 'border-slate-500 text-slate-500'}`}>
                {task.paymentStatus === 'Escrowed' ? '🛡️ Escrow Secured' : '⚠️ Pending Funding'}
            </span>
        </div>
        <p className="text-sm text-slate-400 line-clamp-2 mb-8 italic">"{task.description}"</p>
      </div>

      <div className="pt-6 border-t border-slate-700/50">
        <div className="flex justify-between items-center mb-6">
            <p className="text-2xl font-black text-white">{task.reward} ETH</p>
            {isStudent && task.status === 'Open' ? (
                <button onClick={() => onApply(task.id)} className="bg-brand-primary hover:bg-brand-secondary px-8 py-2.5 rounded-2xl font-black text-[10px] uppercase text-white shadow-lg shadow-brand-primary/20 hover:scale-105 transition-all">Apply</button>
            ) : <span className="text-[9px] font-black uppercase px-3 py-1 rounded-full border border-slate-600 bg-slate-800 text-slate-400 tracking-widest">{task.status}</span>}
        </div>

        {isStudent && task.status === 'In Progress' && task.assigneeId === user?.id && (
           <div className="mt-2 p-6 bg-base-100/50 rounded-3xl border border-slate-700 shadow-inner">
             {!isConnected ? (
               <div className="text-center space-y-3">
                 <p className="text-[9px] font-black text-brand-primary uppercase tracking-widest">Connect Wallet to finish</p>
                 <div className="flex justify-center scale-75"><ConnectButton /></div>
               </div>
             ) : (
               <div className="space-y-4 text-center">
                 <input className="w-full bg-base-300 border border-slate-600 p-3 rounded-xl text-xs outline-none focus:border-brand-primary text-white" placeholder="GitHub Work Link" value={link} onChange={e => setLink(e.target.value)} />
                 <button onClick={() => link && onSubmitWork(task.id, link)} className="w-full bg-brand-primary text-white py-3 rounded-xl text-[10px] font-black uppercase shadow-lg shadow-brand-primary/20 hover:scale-105 active:scale-95 transition-all">Submit Work</button>
               </div>
             )}
           </div>
        )}
      </div>
    </div>
  );
};
export default TaskCard;