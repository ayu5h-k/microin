import * as React from 'react';
import { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import TaskCard from './components/TaskCard';
import NftCard from './components/NftCard';
import { LoginForm } from './components/LoginForm';
import ProfileEditor from './components/ProfileEditor';
import { StudentView, CompanyView } from './types';
import type { Task, User } from './types';
import * as api from './services/apiService';
import { PlusCircleIcon, SparklesIcon, BriefcaseIcon, EditIcon, TrashIcon, CheckIcon } from './components/icons';
import { useAccount, useDisconnect } from 'wagmi';

const App: React.FC = () => {
    const [user, setUser] = useState<User | null>(null);
    const [isGuest, setIsGuest] = useState(false);
    const [allTasks, setAllTasks] = useState<Task[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeView, setActiveView] = useState<number>(0);
    const [editingTask, setEditingTask] = useState<Task | null>(null);

    const { address, isConnected } = useAccount();
    const { disconnect } = useDisconnect();

    const loadData = useCallback(async () => {
        const tasks = await api.fetchTasks();
        setAllTasks(tasks);
        setIsLoading(false);
    }, []);

    useEffect(() => { loadData(); }, [loadData]);

    useEffect(() => {
        if (isConnected && address && user && user.walletAddress !== address) {
            api.linkWallet(user.id, address).then(setUser);
        }
    }, [isConnected, address, user]);

    const handleLogout = () => { disconnect(); setUser(null); setIsGuest(false); setActiveView(0); };

    const handleSaveTask = async (data: any) => {
        const payload = { 
            ...data, 
            skills: typeof data.skills === 'string' ? data.skills.split(',') : data.skills,
            employerId: user!.id,
            company: user!.name
        };
        editingTask ? await api.updateTask(editingTask.id, payload) : await api.postTask(payload);
        setEditingTask(null); setActiveView(0); loadData();
    };

    const renderContent = () => {
        if (isLoading) return <div className="p-20 text-center font-black animate-pulse text-brand-primary tracking-widest">INITIALIZING MICROIN...</div>;
        if (!user && isGuest) return (
            <div className="grid md:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                {allTasks.filter(t => t.status === 'Open').map(t => <TaskCard key={t.id} task={t} user={null} onApply={() => {}} onSubmitWork={() => {}} />)}
            </div>
        );
        if (!user) return <LoginForm onLogin={async (e, p) => setUser(await api.login(e, p))} onSignup={async (d) => setUser(await api.signup(d))} onGuest={() => setIsGuest(true)} />;

        if (user.role === 'employer') {
            if (activeView === 1 || editingTask) return (
                <div className="max-w-2xl mx-auto bg-base-200 p-12 rounded-[3rem] border border-base-300 shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-primary to-brand-secondary" />
                    <h2 className="text-3xl font-black mb-8 uppercase tracking-tighter">{editingTask ? 'Edit Listing' : 'New Internship'}</h2>
                    <form onSubmit={(e: any) => {
                        e.preventDefault();
                        handleSaveTask({ title: e.target.title.value, description: e.target.desc.value, skills: e.target.skills.value, reward: Number(e.target.reward.value) });
                    }} className="space-y-6">
                        <div className="space-y-1"><label className="text-[10px] font-black uppercase text-content-200 ml-2">Title</label><input name="title" defaultValue={editingTask?.title} className="w-full bg-base-300 p-4 rounded-2xl outline-none border border-base-100 focus:border-brand-primary transition-all" required /></div>
                        <div className="space-y-1"><label className="text-[10px] font-black uppercase text-content-200 ml-2">Description</label><textarea name="desc" defaultValue={editingTask?.description} className="w-full bg-base-300 p-4 rounded-2xl outline-none border border-base-100 focus:border-brand-primary transition-all" rows={4} required /></div>
                        <div className="grid grid-cols-2 gap-4">
                           <div className="space-y-1"><label className="text-[10px] font-black uppercase text-content-200 ml-2">Skills</label><input name="skills" defaultValue={editingTask?.skills?.join(',')} className="w-full bg-base-300 p-4 rounded-2xl outline-none border border-base-100" required /></div>
                           <div className="space-y-1"><label className="text-[10px] font-black uppercase text-content-200 ml-2">Reward (USDC)</label><input name="reward" type="number" defaultValue={editingTask?.reward} className="w-full bg-base-300 p-4 rounded-2xl outline-none border border-base-100" required /></div>
                        </div>
                        <div className="flex justify-end gap-4 pt-6">
                            <button type="button" onClick={() => {setEditingTask(null); setActiveView(0)}}>Cancel</button>
                            <button type="submit" className="bg-brand-primary px-10 py-4 rounded-2xl font-black text-white shadow-lg shadow-brand-primary/20 hover:scale-105 active:scale-95 transition-all">CONFIRM</button>
                        </div>
                    </form>
                </div>
            );

            return (
                <div className="space-y-12">
                    <div className="flex justify-between items-end">
                        <div>
                            <h2 className="text-5xl font-black tracking-tighter text-content-100">{user.name}</h2>
                            <p className="text-brand-primary font-bold uppercase text-xs mt-2 tracking-widest">Active Operations Center</p>
                        </div>
                        <button onClick={() => setActiveView(1)} className="bg-brand-primary hover:bg-brand-secondary px-8 py-4 rounded-2xl font-black text-white flex items-center shadow-xl shadow-brand-primary/20 transition-all hover:-translate-y-1">
                            <PlusCircleIcon className="h-5 w-5 mr-2" /> NEW INTERNSHIP
                        </button>
                    </div>
                    <div className="grid lg:grid-cols-3 gap-10">
                        {['Applied', 'In Progress', 'Submitted'].map(status => (
                            <div key={status} className="bg-base-200/50 backdrop-blur-md p-8 rounded-[2.5rem] border border-base-300 shadow-2xl">
                                <div className="flex justify-between items-center mb-8 border-b border-base-100 pb-4">
                                    <h3 className="text-xs font-black uppercase tracking-[0.2em] text-content-200">{status}</h3>
                                    <span className="bg-base-300 px-3 py-1 rounded-full text-[10px] font-black">{allTasks.filter(t => t.status === status && t.employerId === user.id).length}</span>
                                </div>
                                <div className="space-y-5">
                                    {allTasks.filter(t => t.status === status && t.employerId === user.id).map(t => (
                                        <div key={t.id} className="bg-base-300 p-6 rounded-3xl border border-base-100 relative group hover:border-brand-primary/30 transition-all">
                                            <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-all">
                                                <button onClick={() => setEditingTask(t)} className="p-2 bg-base-100 rounded-xl hover:text-brand-primary shadow-sm"><EditIcon /></button>
                                                <button onClick={() => api.deleteTask(t.id).then(loadData)} className="p-2 bg-base-100 rounded-xl hover:text-red-500 shadow-sm"><TrashIcon /></button>
                                            </div>
                                            <p className="font-bold text-content-100 pr-12">{t.title}</p>
                                            {status === 'Applied' && <button onClick={() => api.acceptStudent(t.id).then(loadData)} className="w-full bg-brand-primary hover:bg-brand-secondary mt-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest text-white shadow-lg">Review & Accept</button>}
                                            {status === 'Submitted' && (
                                                <div className="mt-6 space-y-3">
                                                    <a href={t.submissions[0]?.content} target="_blank" className="block text-center py-2 bg-base-100 rounded-xl text-[10px] font-black text-brand-secondary border border-base-300 hover:bg-base-200">VIEW DELIVERABLES ↗</a>
                                                    <button onClick={() => api.approveTask(t.id).then(loadData)} className="w-full bg-green-600 hover:bg-green-500 py-3 rounded-xl text-[10px] font-black uppercase text-white shadow-lg">APPROVE & MINT</button>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            );
        }

        // --- STUDENT DASHBOARD ---
        const active = allTasks.filter(t => (t.applicantId === user.id || t.assigneeId === user.id) && t.status !== 'Completed');
        const available = allTasks.filter(t => t.status === 'Open' && t.applicantId !== user.id);

        return (
            <div className="animate-in fade-in duration-700">
                <nav className="flex space-x-10 border-b border-base-300 mb-12">
                    {['Marketplace', 'Credential Portfolio', 'Profile Settings'].map((l, i) => (
                        <button key={l} onClick={() => setActiveView(i)} className={`pb-5 px-1 text-sm font-black uppercase tracking-widest transition-all ${activeView === i ? 'text-brand-primary border-b-4 border-brand-primary' : 'text-content-200'}`}>{l}</button>
                    ))}
                </nav>
                
                {activeView === 0 && (
                    <div className="space-y-16">
                        {active.length > 0 && (
                            <section>
                                <div className="flex items-center mb-8 text-brand-secondary"><SparklesIcon className="h-6 w-6 mr-3" /><h2 className="text-3xl font-black uppercase tracking-tighter">Active assignments</h2></div>
                                <div className="grid md:grid-cols-3 gap-10">{active.map(t => <TaskCard key={t.id} task={t} user={user} onApply={(id:any) => api.applyToTask(id, user.id).then(loadData)} onSubmitWork={(id:any, link:any) => api.submitWork(id, {studentId: user.id, studentName: user.name, content: link}).then(loadData)} />)}</div>
                            </section>
                        )}
                        <section>
                            <div className="flex items-center mb-8 text-brand-primary"><BriefcaseIcon className="h-6 w-6 mr-3" /><h2 className="text-3xl font-black uppercase tracking-tighter">Discover Tasks</h2></div>
                            <div className="grid md:grid-cols-3 gap-10">{available.map(t => <TaskCard key={t.id} task={t} user={user} onApply={(id:any) => api.applyToTask(id, user.id).then(loadData)} onSubmitWork={() => {}} />)}</div>
                        </section>
                    </div>
                )}
                {activeView === 1 && <div className="grid md:grid-cols-4 gap-8">{user.portfolio.map(n => <NftCard key={n.id} nft={n} />)}</div>}
                {activeView === 2 && <ProfileEditor user={user} onUpdate={(d: any) => api.updateUser(user.id, d).then(setUser)} />}
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-[#0F172A] text-content-100 font-sans selection:bg-brand-primary">
            <Header user={user} isGuest={isGuest} onLogout={handleLogout} />
            <main className="container mx-auto px-6 py-12">{renderContent()}</main>
            <footer className="py-20 text-center opacity-30 text-[10px] font-black uppercase tracking-[0.5em]">MICROIN PROTOCOL / BLOCKCERT V3.0</footer>
        </div>
    );
};

export default App;