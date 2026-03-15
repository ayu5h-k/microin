import * as React from 'react';
import { useState, useEffect, useCallback } from 'react';
import { useAccount, useDisconnect, useWriteContract } from 'wagmi';
import { parseEther } from 'viem';
import Header from './components/Header';
import TaskCard from './components/TaskCard';
import NftCard from './components/NftCard';
import { LoginForm } from './components/LoginForm';
import ProfileEditor from './components/ProfileEditor';
import { StudentView, CompanyView } from './types';
import type { Task, User } from './types';
import * as api from './services/apiService';
import { PlusCircleIcon, EditIcon, TrashIcon, SparklesIcon, BriefcaseIcon } from './components/icons';

const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3"; // Use your actual address
const CONTRACT_ABI = [{ "inputs": [{ "name": "_taskId", "type": "string" }], "name": "fundTask", "outputs": [], "stateMutability": "payable", "type": "function" }, { "inputs": [{ "name": "_taskId", "type": "string" }, { "name": "_student", "type": "address" }], "name": "releasePayment", "outputs": [], "stateMutability": "nonpayable", "type": "function" }] as const;

const App: React.FC = () => {
    const [user, setUser] = useState<User | null>(null);
    const [isGuest, setIsGuest] = useState(false);
    const [allTasks, setAllTasks] = useState<Task[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeView, setActiveView] = useState(0);
    const [editingTask, setEditingTask] = useState<Task | null>(null);

    const { address, isConnected } = useAccount();
    const { disconnect } = useDisconnect();
    const { writeContractAsync } = useWriteContract();

    const refresh = useCallback(async () => {
        const data = await api.fetchTasks();
        setAllTasks(data);
        setIsLoading(false);
    }, []);

    useEffect(() => { refresh(); }, [refresh]);

    useEffect(() => {
        if (isConnected && address && user && user.walletAddress !== address) {
            api.linkWallet(user.id, address).then(setUser);
        }
    }, [isConnected, address, user]);

    const handleLogout = () => { disconnect(); setUser(null); setIsGuest(false); };

    const handleFund = async (taskId: string, amount: number) => {
        try {
            await writeContractAsync({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'fundTask', args: [taskId], value: parseEther(amount.toString()) });
            await api.updateTask(taskId, { paymentStatus: 'Escrowed' });
            refresh();
        } catch (e) { alert("Funding failed"); }
    };

    const handleApproveWork = async (taskId: string) => {
        const t = allTasks.find(x => x.id === taskId);
        const student = (await api.fetchAllUsers()).find((u:User) => u.id === t?.assigneeId);
        try {
            const tx = await writeContractAsync({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'releasePayment', args: [taskId, student!.walletAddress as `0x${string}`] });
            const res = await api.approveTask(taskId, tx);
            if (user?.id === res.updatedUser.id) setUser(res.updatedUser);
            refresh();
        } catch (e) { alert("Release failed"); }
    };

    const handleSaveTask = async (d: any) => {
        const payload = { ...d, skills: typeof d.skills === 'string' ? d.skills.split(',') : d.skills, employerId: user!.id, company: user!.name };
        editingTask ? await api.updateTask(editingTask.id, payload) : await api.postTask(payload);
        setEditingTask(null); setActiveView(0); refresh();
    };

    const renderContent = () => {
        if (isLoading) return <div className="p-20 text-center font-black animate-pulse">CONNECTING...</div>;
        if (!user && isGuest) return <div className="grid md:grid-cols-3 gap-8">{allTasks.filter(t => t.status === 'Open').map(t => <TaskCard key={t.id} task={t} user={null} onApply={() => {}} onSubmitWork={() => {}} />)}</div>;
        if (!user) return <LoginForm onLogin={async (e, p) => setUser(await api.login(e, p))} onSignup={async (d:any) => setUser(await api.signup(d))} onGuest={() => setIsGuest(true)} />;

        if (user.role === 'employer') {
            if (activeView === 1 || editingTask) return <TaskForm initial={editingTask} onBack={() => {setEditingTask(null); setActiveView(0)}} onSave={handleSaveTask} />;
            return (
                <div className="space-y-12">
                    <div className="flex justify-between items-center"><h2 className="text-4xl font-black">{user.name}</h2><button onClick={() => setActiveView(1)} className="bg-brand-primary p-4 rounded-2xl shadow-lg"><PlusCircleIcon className="h-6 w-6 text-white" /></button></div>
                    <div className="grid md:grid-cols-3 gap-8">
                        {['Applied', 'In Progress', 'Submitted'].map(status => (
                            <div key={status} className="bg-base-200 p-8 rounded-[3rem] border border-base-300">
                                <h3 className="text-xs font-black uppercase text-content-200 mb-6 border-b border-base-100 pb-4">{status}</h3>
                                {allTasks.filter(t => t.status === status && t.employerId === user.id).map(t => (
                                    <div key={t.id} className="bg-base-300 p-6 rounded-3xl mb-4 relative group border border-base-100">
                                        <div className="absolute top-4 right-4 flex gap-3 opacity-0 group-hover:opacity-100 transition-all">
                                            <button onClick={() => setEditingTask(t)} className="text-brand-primary"><EditIcon /></button>
                                            <button onClick={() => api.deleteTask(t.id).then(refresh)} className="text-red-500"><TrashIcon /></button>
                                        </div>
                                        <p className="font-bold text-sm mb-4">{t.title}</p>
                                        {status === 'Applied' && <button onClick={() => api.acceptStudent(t.id).then(refresh)} className="w-full bg-brand-primary text-white text-[10px] py-2 rounded-xl font-black uppercase">Accept</button>}
                                        {status === 'In Progress' && t.paymentStatus === 'Unfunded' && <button onClick={() => handleFund(t.id, t.reward)} className="w-full bg-yellow-600 text-white text-[10px] py-2 rounded-xl font-black uppercase">Fund {t.reward} ETH</button>}
                                        {status === 'Submitted' && (
                                            <div className="space-y-3">
                                                <a href={t.submissions[0]?.content} target="_blank" className="block text-center text-[10px] text-brand-secondary underline">View Work Link ↗</a>
                                                <button onClick={() => handleApproveWork(t.id)} className="w-full bg-green-600 text-white text-[10px] py-2 rounded-xl font-black uppercase">Approve & Pay</button>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>
                </div>
            );
        }

        const active = allTasks.filter(t => (t.applicantId === user.id || t.assigneeId === user.id) && t.status !== 'Completed');
        const available = allTasks.filter(t => t.status === 'Open' && t.applicantId !== user.id);

        return (
            <div>
                <nav className="flex space-x-10 border-b border-base-300 mb-12">
                    {['Marketplace', 'Portfolio', 'Settings'].map((l, i) => (
                        <button key={l} onClick={() => setActiveView(i)} className={`pb-5 px-1 text-sm font-black uppercase tracking-widest transition-all ${activeView === i ? 'text-brand-primary border-b-4 border-brand-primary' : 'text-content-200'}`}>{l}</button>
                    ))}
                </nav>
                {activeView === 0 && (
                    <div className="space-y-16">
                        {active.length > 0 && (
                            <section>
                                <h2 className="text-xl font-black mb-6 text-brand-secondary uppercase flex items-center"><SparklesIcon className="h-5 w-5 mr-2" /> My Tasks</h2>
                                <div className="grid md:grid-cols-3 gap-8">{active.map(t => <TaskCard key={t.id} task={t} user={user} onApply={(id:any) => api.applyToTask(id, user.id).then(refresh)} onSubmitWork={(id:any, link:any) => api.submitWork(id, {studentId: user.id, studentName: user.name, content: link}).then(refresh)} />)}</div>
                            </section>
                        )}
                        <section>
                            <h2 className="text-xl font-black mb-6 text-brand-primary uppercase flex items-center"><BriefcaseIcon className="h-5 w-5 mr-2" /> Marketplace</h2>
                            <div className="grid md:grid-cols-3 gap-8">{available.map(t => <TaskCard key={t.id} task={t} user={user} onApply={(id:any) => api.applyToTask(id, user.id).then(refresh)} onSubmitWork={() => {}} />)}</div>
                        </section>
                    </div>
                )}
                {activeView === 1 && <div className="grid md:grid-cols-4 gap-6">{user.portfolio.map(n => <NftCard key={n.id} nft={n} />)}</div>}
                {activeView === 2 && <ProfileEditor user={user} onUpdate={(d: any) => api.updateUser(user.id, d).then(setUser)} />}
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-[#0F172A] text-content-100 font-sans">
            <Header user={user} isGuest={isGuest} onLogout={handleLogout} />
            <main className="container mx-auto px-6 py-12">{renderContent()}</main>
        </div>
    );
};

const TaskForm = ({ initial, onBack, onSave }: any) => {
    const [form, setForm] = useState({ title: initial?.title || '', description: initial?.description || '', skills: initial?.skills?.join(',') || '', reward: initial?.reward || 0.01 });
    return (
        <div className="max-w-2xl mx-auto bg-base-200 p-12 rounded-[3rem] border border-base-300 shadow-2xl">
            <h2 className="text-3xl font-black mb-8 uppercase">{initial ? 'Edit' : 'New'} Task</h2>
            <form onSubmit={(e) => { e.preventDefault(); onSave(form); }} className="space-y-4">
                <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Title" className="w-full bg-base-300 p-4 rounded-2xl outline-none" required />
                <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Desc" className="w-full bg-base-300 p-4 rounded-2xl outline-none" rows={4} required />
                <input value={form.skills} onChange={e => setForm({...form, skills: e.target.value})} placeholder="Skills (comma separated)" className="w-full bg-base-300 p-4 rounded-2xl outline-none" required />
                <input type="number" step="0.001" value={form.reward} onChange={e => setForm({...form, reward: Number(e.target.value)})} placeholder="ETH" className="w-full bg-base-300 p-4 rounded-2xl outline-none" required />
                <div className="flex justify-end gap-4 mt-6"><button type="button" onClick={onBack}>Cancel</button><button type="submit" className="bg-brand-primary px-10 py-3 rounded-2xl font-black text-white uppercase shadow-lg">Save</button></div>
            </form>
        </div>
    );
};

export default App;