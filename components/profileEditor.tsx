import * as React from 'react';
import { useState } from 'react';
import type { User, Education } from '../types';
import { UserIcon, CodeBracketIcon, BuildingOfficeIcon } from './icons';

interface ProfileEditorProps {
  user: User;
  onUpdate: (data: Partial<User>) => void;
}

const ProfileEditor: React.FC<ProfileEditorProps> = ({ user, onUpdate }) => {
  const [newSkill, setNewSkill] = useState('');
  const [edu, setEdu] = useState<Education>({ school: '', degree: '', year: '' });

  return (
    <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-10 animate-in fade-in duration-500">
      <div className="bg-base-200 p-8 rounded-[2rem] border border-base-300">
        <h3 className="text-xl font-black mb-6 uppercase">Identity & Skills</h3>
        <div className="space-y-4">
          <input className="w-full bg-base-300 p-3 rounded-xl border border-base-100 outline-none" 
                 placeholder="Resume Link" defaultValue={user.resumeUrl} onBlur={(e) => onUpdate({ resumeUrl: e.target.value })} />
          <input className="w-full bg-base-300 p-3 rounded-xl border border-base-100 outline-none" 
                 placeholder="Profile Image URL" defaultValue={user.profilePic} onBlur={(e) => onUpdate({ profilePic: e.target.value })} />
          <div className="flex gap-2">
            <input className="flex-1 bg-base-300 p-3 rounded-xl border border-base-100 outline-none" placeholder="Add Skill" value={newSkill} onChange={e => setNewSkill(e.target.value)} />
            <button onClick={() => { onUpdate({ skills: [...user.skills, newSkill] }); setNewSkill(''); }} className="bg-brand-primary px-4 rounded-xl font-bold">+</button>
          </div>
          <div className="flex flex-wrap gap-2 pt-2">
            {user.skills.map(s => <span key={s} className="px-2 py-1 bg-base-100 rounded-lg text-[10px] font-bold">{s}</span>)}
          </div>
        </div>
      </div>

      <div className="bg-base-200 p-8 rounded-[2rem] border border-base-300">
        <h3 className="text-xl font-black mb-6 uppercase">Education</h3>
        <div className="space-y-3 mb-6">
          <input className="w-full bg-base-300 p-2 rounded-lg text-sm" placeholder="School" value={edu.school} onChange={e => setEdu({...edu, school: e.target.value})} />
          <input className="w-full bg-base-300 p-2 rounded-lg text-sm" placeholder="Degree" value={edu.degree} onChange={e => setEdu({...edu, degree: e.target.value})} />
          <button onClick={() => { onUpdate({ education: [...user.education, edu] }); setEdu({school:'', degree:'', year:''}); }} className="w-full bg-base-100 py-2 rounded-lg text-xs font-bold border border-base-300">Add History</button>
        </div>
        {user.education.map((e, i) => (
          <div key={i} className="p-3 bg-base-300 rounded-xl mb-2 text-xs border border-base-100">
            <p className="font-bold">{e.degree}</p>
            <p className="text-content-200">{e.school}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProfileEditor; // Ensure this line exists!