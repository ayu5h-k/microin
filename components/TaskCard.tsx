import * as React from 'react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useAccount } from 'wagmi';
import type { Task, User } from '../types';

const TaskCard: React.FC<{ task: Task, user: User | null, onApply: (id: string) => void, onSubmitWork: (id: string, link: string) => void }> = ({ task, user, onApply, onSubmitWork }) => {
  const [link, setLink] = React.useState('');
  const { isConnected } = useAccount();
  const isStudent = user?.role === 'student';

  return (
    <div className="bg-[#1E293B] rounded-[2.5rem] border border-slate-700 p-8 flex flex-col justify-between shadow-2xl transition-all hover:border-brand-primary/50 group relative">
      <div>
        <h3 className="text-xl font-black text-white mb-1">{task.title}</h3>
        <p className="text-[10px] uppercase font-black text-brand-primary mb-6 tracking-widest">{task.company}</p>
        <p className="text-sm text-slate-400 line-clamp-2 mb-8 italic leading-relaxed">"{task.description}"</p>
      </div>

      <div className="pt-6 border-t border-slate-700/50">
        <div className="flex justify-between items-center mb-6">
            <p className="text-2xl font-black text-white">{task.reward} <span className="text-xs text-slate-500 uppercase">ETH</span></p>
            {isStudent && task.status === 'Open' ? (
                <button onClick={() => onApply(task.id)} className="bg-brand-primary px-8 py-2.5 rounded-2xl font-black text-[10px] uppercase text-white shadow-lg">Apply</button>
            ) : <span className="text-[8px] font-black uppercase px-3 py-1 rounded-full border border-slate-600 bg-slate-800 text-slate-400">{task.status}</span>}
        </div>

        {isStudent && task.status === 'In Progress' && task.assigneeId === user?.id && (
           <div className="mt-2 p-6 bg-base-100/50 rounded-3xl border border-slate-700 shadow-inner">
             {!isConnected ? (
               <div className="space-y-3 text-center">
                 <p className="text-[9px] font-black text-brand-primary uppercase tracking-widest">Connect Wallet to Submit</p>
                 <div className="flex justify-center scale-75"><ConnectButton /></div>
               </div>
             ) : (
               <div className="space-y-4">
                 <input className="w-full bg-base-300 border border-slate-600 p-3 rounded-xl text-xs text-white outline-none focus:border-brand-primary" placeholder="GitHub Link" onChange={e => setLink(e.target.value)} />
                 <button onClick={() => link && onSubmitWork(task.id, link)} className="w-full bg-brand-primary text-white py-3 rounded-xl text-[10px] font-black uppercase shadow-lg">Submit Work</button>
               </div>
             )}
           </div>
        )}
      </div>
    </div>
  );
};
export default TaskCard;