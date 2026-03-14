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
import { PlusCircleIcon, SparklesIcon, BriefcaseIcon, EditIcon, TrashIcon } from './components/icons';
import { useAccount, useDisconnect } from 'wagmi';

const MarketplaceView = ({ user, tasks, onApply, onSubmitWork }: any) => {
    const ongoing = tasks.filter((t: any) => user && (t.applicantId === user.id || t.assigneeId === user.id) && t.status !== 'Completed');
    const available = tasks.filter((t: any) => t.status === 'Open' && t.applicantId !== user?.id);

    return (
        <div className="space-y-12">
            {user?.role === 'student' && ongoing.length > 0 && (
                <section>
                    <div className="flex items-center mb-6 text-brand-secondary"><SparklesIcon className="h-6 w-6 mr-2" /><h2 className="text-2xl font-black">MY ASSIGNMENTS</h2></div>
                    <div className="grid md:grid-cols-3 gap-8">{ongoing.map((t:any) => <TaskCard key={t.id} task={t} user={user} onApply={onApply} onSubmitWork={onSubmitWork} />)}</div>
                </section>
            )}
            <section>
                <div className="flex items-center mb-6 text-brand-primary"><BriefcaseIcon className="h-6 w-6 mr-2" /><h2 className="text-2xl font-black">MARKETPLACE</h2></div>
                <div className="grid md:grid-cols-3 gap-8">{available.map((t:any) => <TaskCard key={t.id} task={t} user={user} onApply={onApply} onSubmitWork={onSubmitWork} />)}</div>
            </section>
        </div>
    );
};

const EmployerDashboard = ({ user, tasks, onEdit, onDelete, onAccept, onApprove, onNew }: any) => {
    const myTasks = tasks.filter((t: any) => t.employerId === user.id);
    return (
        <div className="space-y-12">
            <div className="flex justify-between items-center bg-base-200 p-8 rounded-[2.5rem] border border-base-300 shadow-xl">
                <h2 className="text-4xl font-black tracking-tighter">Employer Console</h2>
                <button onClick={onNew} className="bg-brand-primary p-4 rounded-2xl shadow-lg hover:scale-110 transition-all"><PlusCircleIcon className="h-6 w-6 text-white" /></button>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
                {['Applied', 'In Progress', 'Submitted'].map(status => (
                    <div key={status} className="bg-base-200 p-8 rounded-[3rem] border border-base-300 shadow-xl">
                        <h3 className="text-[10px] font-black uppercase text-content-200 mb-6 border-b border-base-100 pb-4 tracking-[0.2em]">{status}</h3>
                        {myTasks.filter((t: any) => t.status === status).map((t: any) => (
                            <div key={t.id} className="bg-base-300 p-6 rounded-3xl mb-4 relative group">
                                <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-all">
                                    <button onClick={() => onEdit(t)} className="p-2 bg-base-100 rounded-xl hover:text-brand-primary"><EditIcon /></button>
                                    <button onClick={() => onDelete(t.id)} className="p-2 bg-base-100 rounded-xl hover:text-red-500"><TrashIcon /></button>
                                </div>
                                <p className="font-bold pr-12">{t.title}</p>
                                {status === 'Applied' && <button onClick={() => onAccept(t.id)} className="w-full bg-brand-primary mt-4 py-2 rounded-xl text-[10px] font-black uppercase">Accept Student</button>}
                                {status === 'Submitted' && (
                                    <div className="mt-4">
                                        <a href={t.submissions[0]?.content} target="_blank" className="block text-center py-2 bg-base-100 rounded-xl text-[9px] font-black text-brand-secondary mb-2 border border-base-200">VIEW LINK ↗</a>
                                        <button onClick={() => onApprove(t.id)} className="w-full bg-green-600 py-2 rounded-xl text-[10px] font-black uppercase text-white">Issue Blockcert</button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                ))}
            </div>
            <div className="bg-base-200 p-10 rounded-[3rem] border border-base-300">
                <h3 className="text-xl font-black mb-8 uppercase tracking-tighter">Internship Catalog</h3>
                <div className="grid md:grid-cols-4 gap-6">
                    {myTasks.filter((t: any) => t.status === 'Open' || t.status === 'Completed').map((t: any) => (
                        <div key={t.id} className="bg-base-300 p-6 rounded-3xl border border-base-100 flex flex-col justify-between">
                            <p className="font-bold text-xs">{t.title}</p>
                            <div className="flex justify-between items-center mt-6">
                                <span className="text-[9px] font-black uppercase opacity-40">{t.status}</span>
                                <div className="flex gap-2">
                                    <button onClick={() => onEdit(t)}><EditIcon className="w-4 h-4" /></button>
                                    <button onClick={() => onDelete(t.id)}><TrashIcon className="w-4 h-4" /></button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

const TaskForm = ({ initial, onBack, onSave }: any) => {
    const [form, setForm] = useState({ 
        title: initial?.title || '', 
        description: initial?.description || '', 
        skills: initial?.skills?.join(',') || '', 
        reward: initial?.reward || 100 
    });
    return (
        <div className="max-w-2xl mx-auto bg-base-200 p-12 rounded-[3rem] border border-base-300 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-primary to-brand-secondary" />
            <h2 className="text-3xl font-black mb-8 uppercase tracking-tighter">{initial ? 'Edit Listing' : 'New Internship'}</h2>
            <form onSubmit={(e) => { e.preventDefault(); onSave(form); }} className="space-y-6">
                <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Internship Title" className="w-full bg-base-300 p-4 rounded-2xl outline-none border border-base-100" required />
                <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Description" className="w-full bg-base-300 p-4 rounded-2xl outline-none border border-base-100" rows={4} required />
                <input value={form.skills} onChange={e => setForm({...form, skills: e.target.value})} placeholder="Skills (comma separated)" className="w-full bg-base-300 p-4 rounded-2xl outline-none border border-base-100" required />
                <input type="number" value={form.reward} onChange={e => setForm({...form, reward: Number(e.target.value)})} placeholder="Reward" className="w-full bg-base-300 p-4 rounded-2xl outline-none border border-base-100" required />
                <div className="flex justify-end gap-4 mt-6"><button type="button" onClick={onBack}>Cancel</button><button type="submit" className="bg-brand-primary px-10 py-4 rounded-2xl font-black text-white uppercase shadow-lg shadow-brand-primary/20 hover:scale-105 active:scale-95 transition-all">CONFIRM</button></div>
            </form>
        </div>
    );
};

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

    const handleSaveTask = async (d: any) => {
        const payload = { ...d, skills: typeof d.skills === 'string' ? d.skills.split(',') : d.skills, employerId: user?.id, company: user?.name };
        editingTask ? await api.updateTask(editingTask.id, payload) : await api.postTask(payload);
        setEditingTask(null); setActiveView(0); loadData();
    };

    const renderContent = () => {
        if (isLoading) return <div className="p-20 text-center font-black animate-pulse text-brand-primary tracking-widest">PROTOCOL INITIALIZING...</div>;
        if (!user && isGuest) return <MarketplaceView user={null} tasks={allTasks} onApply={() => {}} onSubmitWork={() => {}} />;
        if (!user) return <LoginForm onLogin={async (e, p) => setUser(await api.login(e, p))} onSignup={async (d:any) => setUser(await api.signup(d))} onGuest={() => setIsGuest(true)} />;

        if (user.role === 'employer') {
            if (activeView === 1 || editingTask) return <TaskForm initial={editingTask} onBack={() => {setEditingTask(null); setActiveView(0)}} onSave={handleSaveTask} />;
            return <EmployerDashboard user={user} tasks={allTasks} onEdit={setEditingTask} onDelete={(id:any) => api.deleteTask(id).then(loadData)} onAccept={(id:any) => api.acceptStudent(id).then(loadData)} onApprove={(id:any) => api.approveTask(id).then(loadData)} onNew={() => setActiveView(1)} />;
        }

        return (
            <div>
                <nav className="flex space-x-10 border-b border-base-300 mb-12">
                    {['Marketplace', 'Portfolio', 'Profile'].map((l, i) => (
                        <button key={l} onClick={() => setActiveView(i)} className={`pb-5 px-1 text-sm font-black uppercase tracking-widest transition-all ${activeView === i ? 'text-brand-primary border-b-4 border-brand-primary' : 'text-content-200'}`}>{l}</button>
                    ))}
                </nav>
                {activeView === 0 && <MarketplaceView user={user} tasks={allTasks} onApply={(id:any) => api.applyToTask(id, user.id).then(loadData)} onSubmitWork={(id:any, link:any) => api.submitWork(id, {studentId: user.id, studentName: user.name, content: link}).then(loadData)} />}
                {activeView === 1 && <div className="grid md:grid-cols-4 gap-8">{user.portfolio.map(n => <NftCard key={n.id} nft={n} />)}</div>}
                {activeView === 2 && <ProfileEditor user={user} onUpdate={(d: any) => api.updateUser(user.id, d).then(setUser)} />}
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-[#0F172A] text-content-100 font-sans selection:bg-brand-primary">
            <Header user={user} isGuest={isGuest} onLogout={handleLogout} />
            <main className="container mx-auto px-6 py-12">{renderContent()}</main>
        </div>
    );
};

export default App;