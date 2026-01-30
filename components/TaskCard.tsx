import * as React from 'react';
import { useState } from 'react';
import type { Task, User } from '../types';
import { BuildingOfficeIcon, CodeBracketIcon } from './icons';

interface TaskCardProps {
  task: Task;
  user: User | null;
  onApply: (taskId: string) => void;
  onSubmitWork?: (taskId: string, link: string) => void; // New submission callback
  isRecommended?: boolean;
}

const TaskCard: React.FC<TaskCardProps> = ({ 
  task, 
  user, 
  onApply, 
  onSubmitWork,
  isRecommended = false 
}) => {
  const [submissionLink, setSubmissionLink] = useState('');

  const isStudent = user?.role === 'student';
  const isEmployer = user?.role === 'employer';
  const isMyTask = isStudent && (task.applicantId === user?.id || task.assigneeId === user?.id);

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'Applied': return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
      case 'In Progress': return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
      case 'Submitted': return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
      case 'Completed': return 'bg-green-500/20 text-green-400 border-green-500/30';
      default: return 'bg-base-300 text-content-200 border-base-100';
    }
  };

  return (
    <div className={`bg-base-200 rounded-[2rem] shadow-xl p-7 flex flex-col justify-between border-2 transition-all duration-300 group ${
      isRecommended ? 'border-brand-secondary/40 shadow-brand-secondary/10' : 'border-base-300 hover:border-brand-primary/50'
    }`}>
      <div>
        <div className="flex justify-between items-start mb-4">
            <h3 className="text-xl font-black text-content-100 leading-tight group-hover:text-brand-primary transition-colors">
              {task.title}
            </h3>
            {isRecommended && (
              <span className="text-[10px] font-black bg-brand-secondary text-white px-3 py-1 rounded-full uppercase tracking-tighter shadow-lg shadow-brand-secondary/20">
                AI Pick
              </span>
            )}
        </div>

        <div className="flex items-center text-xs font-bold text-content-200 mb-6 uppercase tracking-wider">
            <div className="bg-base-300 p-1.5 rounded-lg mr-3">
              <BuildingOfficeIcon className="h-4 w-4 text-brand-primary"/>
            </div>
            <span>{task.company}</span>
        </div>

        <p className="text-content-200 text-sm mb-6 line-clamp-3 leading-relaxed">
          {task.description}
        </p>

        <div className="mb-6">
            <div className="flex items-center text-[10px] font-black text-content-200 mb-3 uppercase tracking-widest">
                <CodeBracketIcon className="h-3 w-3 mr-2 text-brand-secondary" />
                <span>Required Stack</span>
            </div>
            <div className="flex flex-wrap gap-2">
            {task.skills.map((skill) => (
                <span key={skill} className="px-3 py-1 bg-base-300 border border-base-100 text-content-100 text-[10px] font-bold rounded-lg group-hover:border-brand-primary/30 transition-all">
                  {skill}
                </span>
            ))}
            </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center pt-5 border-t border-base-100">
          <div>
              <p className="text-[10px] font-black text-content-200 uppercase tracking-widest">Bounty</p>
              <p className="text-xl font-black text-brand-primary">
                {task.reward} <span className="text-xs">{task.rewardToken}</span>
              </p>
          </div>

          {/* Dynamic Action Button for Students */}
          {isStudent && task.status === 'Open' && (
            <button 
                onClick={() => onApply(task.id)}
                className="bg-brand-primary hover:bg-brand-secondary text-white font-black py-2.5 px-6 rounded-xl text-sm uppercase tracking-tighter transition-all shadow-lg shadow-brand-primary/20 hover:scale-105 active:scale-95"
            >
              Apply Now
            </button>
          )}

          {/* Status Badge (When not able to apply) */}
          {(task.status !== 'Open' || isEmployer || !user) && (
            <span className={`px-4 py-1.5 text-[10px] font-black rounded-xl border uppercase tracking-widest ${getStatusStyle(task.status)}`}>
              {task.status}
            </span>
          )}
        </div>

        {/* WORK SUBMISSION AREA (Requirement #2) */}
        {isStudent && task.status === 'In Progress' && task.assigneeId === user?.id && (
          <div className="mt-4 p-4 bg-brand-primary/5 rounded-2xl border border-brand-primary/20 animate-in fade-in slide-in-from-bottom-2">
            <label className="text-[10px] font-black text-brand-primary uppercase mb-2 block">Proof of Work (URL)</label>
            <div className="flex gap-2">
              <input 
                type="text" 
                placeholder="GitHub / Drive Link" 
                className="flex-1 bg-base-300 border border-base-100 rounded-lg p-2 text-xs outline-none focus:border-brand-primary"
                value={submissionLink}
                onChange={(e) => setSubmissionLink(e.target.value)}
              />
              <button 
                onClick={() => onSubmitWork?.(task.id, submissionLink)}
                disabled={!submissionLink}
                className="bg-brand-primary text-white px-3 py-2 rounded-lg text-[10px] font-black uppercase disabled:opacity-50"
              >
                Submit
              </button>
            </div>
          </div>
        )}

        {/* FEEDBACK FOR APPLIED STATUS */}
        {isStudent && task.status === 'Applied' && task.applicantId === user?.id && (
          <p className="text-[10px] text-center font-bold text-purple-400 uppercase tracking-tighter italic">
            Waiting for employer to review your profile...
          </p>
        )}

        {/* FEEDBACK FOR SUBMITTED STATUS */}
        {isStudent && task.status === 'Submitted' && task.assigneeId === user?.id && (
          <p className="text-[10px] text-center font-bold text-blue-400 uppercase tracking-tighter italic">
            Solution submitted. Verifying deliverables...
          </p>
        )}
      </div>
    </div>
  );
};

export default TaskCard;