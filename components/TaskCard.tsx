import * as React from 'react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useAccount } from 'wagmi';

const TaskCard = ({ task, user, onApply, onSubmitWork }: any) => {
  const [link, setLink] = React.useState('');
  const { isConnected } = useAccount();
  const isStudent = user?.role === 'student';

  const statusColor = (s:string) => {
      if(s === 'Open') return 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20';
      if(s === 'Applied') return 'text-purple-400 bg-purple-400/10 border-purple-400/20';
      if(s === 'In Progress') return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
      if(s === 'Submitted') return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
      return 'text-content-200 bg-base-300';
  };

  return (
    <div className="bg-[#1E293B] rounded-[2.5rem] border border-slate-700 p-8 flex flex-col justify-between shadow-2xl transition-all hover:scale-[1.02] hover:border-brand-primary/50 relative overflow-hidden group">
      <div className="absolute -right-4 -top-4 w-24 h-24 bg-brand-primary/5 rounded-full blur-3xl group-hover:bg-brand-primary/10" />
      
      <div>
        <div className="flex justify-between items-start mb-4">
            <h3 className="text-xl font-black text-white leading-tight">{task.title}</h3>
        </div>
        <p className="text-[10px] uppercase font-black text-brand-primary mb-6 tracking-widest">{task.company}</p>
        <p className="text-sm text-slate-400 line-clamp-3 mb-8 leading-relaxed italic">"{task.description}"</p>
      </div>

      <div className="pt-6 border-t border-slate-700/50">
        <div className="flex justify-between items-center mb-6">
            <p className="text-2xl font-black text-white">{task.reward}<span className="text-xs ml-1 text-slate-500">USDC</span></p>
            {isStudent && task.status === 'Open' ? (
                <button onClick={() => onApply(task.id)} className="bg-brand-primary hover:bg-brand-secondary px-8 py-2.5 rounded-2xl font-black text-xs uppercase text-white shadow-lg shadow-brand-primary/20">Apply</button>
            ) : <span className={`text-[9px] font-black uppercase px-3 py-1 rounded-full border ${statusColor(task.status)}`}>{task.status}</span>}
        </div>

        {isStudent && task.status === 'In Progress' && task.assigneeId === user?.id && (
           <div className="mt-2 p-6 bg-base-100/50 rounded-3xl border border-slate-700 shadow-inner">
             {!isConnected ? (
               <div className="space-y-3">
                 <p className="text-[9px] font-black text-brand-primary uppercase text-center tracking-widest">Connect Wallet to finish</p>
                 <div className="flex justify-center scale-75"><ConnectButton /></div>
               </div>
             ) : (
               <div className="space-y-4">
                 <input className="w-full bg-base-300 border border-slate-600 p-3 rounded-xl text-xs outline-none focus:border-brand-primary" placeholder="GitHub Work Link" value={link} onChange={e => setLink(e.target.value)} />
                 <button onClick={() => link && onSubmitWork(task.id, link)} className="w-full bg-brand-primary text-white py-3 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] shadow-lg">Submit Deliverables</button>
               </div>
             )}
           </div>
        )}
      </div>
    </div>
  );
};
export default TaskCard;