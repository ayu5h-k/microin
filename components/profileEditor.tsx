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
  const [eduForm, setEduForm] = useState<Education>({ school: '', degree: '', year: '' });

  // Handle adding a skill to the array
  
  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkill.trim()) return;
    if (user.skills.includes(newSkill.trim())) {
      setNewSkill('');
      return;
    }
    onUpdate({ skills: [...user.skills, newSkill.trim()] });
    setNewSkill('');
  };

  // Handle removing a skill
  const handleRemoveSkill = (skillToRemove: string) => {
    onUpdate({ skills: user.skills.filter(s => s !== skillToRemove) });
  };

  // Handle adding education to the history
  const handleAddEducation = () => {
    if (!eduForm.school || !eduForm.degree || !eduForm.year) {
      alert("Please fill in all education fields");
      return;
    }
    onUpdate({ education: [...user.education, eduForm] });
    setEduForm({ school: '', degree: '', year: '' });
  };

  // Handle removing an education entry
  const handleRemoveEducation = (index: number) => {
    const updatedEdu = [...user.education];
    updatedEdu.splice(index, 1);
    onUpdate({ education: updatedEdu });
  };

  return (
    <div className="max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN: Identity & Bio */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-base-200 p-8 rounded-[2.5rem] border border-base-300 shadow-xl">
            <div className="flex flex-col items-center text-center">
              <div className="h-32 w-32 bg-base-300 rounded-full mb-6 overflow-hidden border-4 border-brand-primary/20 shadow-2xl relative group">
                {user.profilePic ? (
                  <img src={user.profilePic} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <UserIcon className="h-16 w-16 text-brand-primary mt-6 ml-8" />
                )}
              </div>
              <h2 className="text-2xl font-black text-content-100">{user.name}</h2>
              <p className="text-xs font-bold text-brand-secondary uppercase tracking-widest mt-1">Verified Student</p>
            </div>

            <div className="mt-10 space-y-4">
              <div>
                <label className="text-[10px] font-black text-content-200 uppercase ml-1 tracking-widest">Profile Picture URL</label>
                <input 
                  className="w-full bg-base-300 border border-base-100 p-3 rounded-xl text-sm mt-1 focus:border-brand-primary outline-none transition-all"
                  placeholder="Link to an image..."
                  defaultValue={user.profilePic}
                  onBlur={(e) => onUpdate({ profilePic: e.target.value })}
                />
              </div>
              <div>
                <label className="text-[10px] font-black text-content-200 uppercase ml-1 tracking-widest">Resume Link (PDF/Drive)</label>
                <input 
                  className="w-full bg-base-300 border border-base-100 p-3 rounded-xl text-sm mt-1 focus:border-brand-primary outline-none transition-all"
                  placeholder="https://drive.google.com/..."
                  defaultValue={user.resumeUrl}
                  onBlur={(e) => onUpdate({ resumeUrl: e.target.value })}
                />
                {user.resumeUrl && (
                  <a href={user.resumeUrl} target="_blank" rel="noreferrer" className="text-[10px] text-brand-primary font-bold mt-2 block hover:underline">
                    View Current Resume ↗
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Skills & Education */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Skills Management */}
          <div className="bg-base-200 p-8 rounded-[2.5rem] border border-base-300 shadow-xl">
            <div className="flex items-center mb-6">
              <CodeBracketIcon className="h-6 w-6 text-brand-primary mr-3" />
              <h3 className="text-xl font-black uppercase tracking-tighter">Skill Stack</h3>
            </div>
            
            <form onSubmit={handleAddSkill} className="flex gap-3 mb-6">
              <input 
                className="flex-1 bg-base-300 border border-base-100 p-3 rounded-2xl outline-none focus:border-brand-primary"
                placeholder="Add a skill (e.g. Python, UX Design)"
                value={newSkill}
                onChange={e => setNewSkill(e.target.value)}
              />
              <button type="submit" className="bg-brand-primary text-white px-6 rounded-2xl font-black shadow-lg shadow-brand-primary/20 hover:scale-105 active:scale-95 transition-all">
                ADD
              </button>
            </form>

            <div className="flex flex-wrap gap-2">
              {user.skills.map(skill => (
                <div key={skill} className="flex items-center bg-base-100 border border-base-300 pl-3 pr-1 py-1 rounded-xl group transition-all hover:border-red-500/50">
                  <span className="text-xs font-bold text-content-100 uppercase">{skill}</span>
                  <button onClick={() => handleRemoveSkill(skill)} className="ml-2 p-1 text-content-200 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Education History */}
          <div className="bg-base-200 p-8 rounded-[2.5rem] border border-base-300 shadow-xl">
            <div className="flex items-center mb-6">
              <BuildingOfficeIcon className="h-6 w-6 text-brand-secondary mr-3" />
              <h3 className="text-xl font-black uppercase tracking-tighter">Academic History</h3>
            </div>

            <div className="grid md:grid-cols-3 gap-3 mb-8 bg-base-300 p-4 rounded-2xl border border-base-100">
              <input 
                className="bg-base-100 p-2.5 rounded-xl text-sm border border-base-300"
                placeholder="School/University"
                value={eduForm.school}
                onChange={e => setEduForm({...eduForm, school: e.target.value})}
              />
              <input 
                className="bg-base-100 p-2.5 rounded-xl text-sm border border-base-300"
                placeholder="Degree/Major"
                value={eduForm.degree}
                onChange={e => setEduForm({...eduForm, degree: e.target.value})}
              />
              <div className="flex gap-2">
                <input 
                  className="w-20 bg-base-100 p-2.5 rounded-xl text-sm border border-base-300"
                  placeholder="Year"
                  value={eduForm.year}
                  onChange={e => setEduForm({...eduForm, year: e.target.value})}
                />
                <button onClick={handleAddEducation} className="flex-1 bg-base-100 text-brand-secondary border border-brand-secondary/30 rounded-xl font-black text-xs hover:bg-brand-secondary hover:text-white transition-all">
                  SAVE
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {user.education.length > 0 ? user.education.map((edu, idx) => (
                <div key={idx} className="flex justify-between items-center p-5 bg-base-300/50 border border-base-100 rounded-3xl relative group">
                  <div>
                    <p className="text-sm font-black text-content-100 uppercase tracking-tight">{edu.degree}</p>
                    <p className="text-xs font-bold text-content-200 mt-1">{edu.school} • {edu.year}</p>
                  </div>
                  <button 
                    onClick={() => handleRemoveEducation(idx)}
                    className="p-2 text-content-200 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    ✕
                  </button>
                </div>
              )) : (
                <p className="text-center text-content-200 text-xs py-4 font-medium italic">No education history added yet.</p>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default ProfileEditor;