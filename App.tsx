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
import { PlusCircleIcon, EditIcon, TrashIcon, SparklesIcon, BriefcaseIcon, OnboardIcon, VerifyIcon, FundIcon } from './components/icons';

// --- CONFIG ---
const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
const CONTRACT_ABI = [
    { "inputs": [{ "name": "_taskId", "type": "string" }], "name": "fundTask", "outputs": [], "stateMutability": "payable", "type": "function" },
    { "inputs": [{ "name": "_taskId", "type": "string" }, { "name": "_student", "type": "address" }], "name": "releasePayment", "outputs": [], "stateMutability": "nonpayable", "type": "function" }
] as const;

// --- EXTERNAL SUB-COMPONENTS (Defined here to prevent re-render bugs) ---

const MarketplaceView: React.FC<{ 
    user: User | null; tasks: Task[]; onApply: (id: string) => void; onSubmitWork: (id: string, link: string) => void; 
}> = ({ user, tasks, onApply, onSubmitWork }) => {
    const ongoing = tasks.filter(t => user && (t.applicantId === user.id || t.assigneeId === user.id) && t.status !== 'Completed');
    const available = tasks.filter(t => t.status === 'Open' && t.applicantId !== user?.id);

    return (
        <div className="space-y-12">
            {user?.role === 'student' && ongoing.length > 0 && (
                <section className="animate-in fade-in slide-in-from-left-4 duration-500">
                    <div className="flex items-center mb-6 text-brand-secondary"><SparklesIcon/><h2 className="text-2xl font-black uppercase tracking-tighter">My Active Internships</h2></div>
                    <div className="grid md:grid-cols-3 gap-8">{ongoing.map(t => <TaskCard key={t.id} task={t} user={user} onApply={onApply} onSubmitWork={onSubmitWork} />)}</div>
                </section>
            )}
            <section>
                <div className="flex items-center mb-6 text-brand-primary"><BriefcaseIcon/><h2 className="text-2xl font-black uppercase tracking-tighter">Available Marketplace</h2></div>
                <div className="grid md:grid-cols-3 gap-8">{available.map(t => <TaskCard key={t.id} task={t} user={user} onApply={onApply} onSubmitWork={onSubmitWork} />)}</div>
            </section>
        </div>  
    );
};

const TaskForm: React.FC<{ initial: Task | null; onBack: () => void; onSave: (data: any) => void; }> = ({ initial, onBack, onSave }) => {
    const [form, setForm] = useState({ 
        title: initial?.title || '', 
        description: initial?.description || '', 
        skills: initial?.skills?.join(',') || '', 
        reward: initial?.reward || 0.01 
    });

    return (
        <div className="max-w-2xl mx-auto bg-base-200 p-12 rounded-[3.5rem] border border-base-300 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-primary to-brand-secondary" />
            <h2 className="text-3xl font-black mb-8 uppercase tracking-tighter">{initial ? 'Update Listing' : 'Create Internship'}</h2>
            <div className="space-y-6">
                <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Position Title" className="w-full bg-base-300 border border-base-100 p-4 rounded-2xl outline-none focus:border-brand-primary" />
                <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Describe the responsibilities..." className="w-full bg-base-300 border border-base-100 p-4 rounded-2xl outline-none focus:border-brand-primary" rows={4} />
                <input value={form.skills} onChange={e => setForm({...form, skills: e.target.value})} placeholder="Skills (comma separated)" className="w-full bg-base-300 border border-base-100 p-4 rounded-2xl outline-none" />
                <input type="number" step="0.001" value={form.reward} onChange={e => setForm({...form, reward: Number(e.target.value)})} placeholder="Bounty Amount (ETH)" className="w-full bg-base-300 border border-base-100 p-4 rounded-2xl outline-none" />
                <div className="flex justify-end gap-4 pt-4">
                    <button onClick={onBack} className="font-bold text-content-200">Cancel</button>
                    <button onClick={() => onSave(form)} className="bg-brand-primary px-10 py-4 rounded-2xl font-black text-white uppercase shadow-lg shadow-brand-primary/20 hover:scale-105 active:scale-95 transition-all">Publish Task</button>
                </div>
            </div>
        </div>
    );
};

// --- MAIN APP COMPONENT ---

const App: React.FC = () => {
    const [user, setUser] = useState<User | null>(null);
    const [isGuest, setIsGuest] = useState(false);
    const [allTasks, setAllTasks] = useState<Task[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [studentTab, setStudentTab] = useState<StudentView>(StudentView.Marketplace);
    const [employerTab, setEmployerTab] = useState<CompanyView>(CompanyView.Dashboard);
    const [editingTask, setEditingTask] = useState<Task | null>(null);

    const { address, isConnected } = useAccount();
    const { disconnect } = useDisconnect();
    const { writeContractAsync } = useWriteContract();

    useEffect(() => {
        const saved = localStorage.getItem('microin_user');
        if (saved) setUser(JSON.parse(saved));
    }, []);

    const refresh = useCallback(async () => {
        const data = await api.fetchTasks();
        setAllTasks(data);
        setIsLoading(false);
    }, []);

    useEffect(() => { refresh(); }, [refresh]);

    useEffect(() => {
        if (isConnected && address && user && user.walletAddress !== address) {
            api.linkWallet(user.id, address).then(u => {
                setUser(u);
                localStorage.setItem('microin_user', JSON.stringify(u));
            });
        }
    }, [isConnected, address, user]);

    const handleLogout = () => {
        disconnect();
        setUser(null);
        setIsGuest(false);
        localStorage.removeItem('microin_user');
    };

    const handleSaveTask = async (d: any) => {
        const payload = { ...d, skills: typeof d.skills === 'string' ? d.skills.split(',') : d.skills, employerId: user!.id, company: user!.name };
        editingTask ? await api.updateTask(editingTask.id, payload) : await api.postTask(payload);
        setEditingTask(null); setEmployerTab(CompanyView.Dashboard); refresh();
    };

    const handleFundEscrow = async (taskId: string, amount: number) => {
        try {
            await writeContractAsync({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'fundTask', args: [taskId], value: parseEther(amount.toString()) });
            await api.updateTask(taskId, { paymentStatus: 'Escrowed' });
            refresh();
            alert("Funds Locked in Escrow!");
        } catch (e) { alert("Blockchain transaction failed."); }
    };

    const handleApproveWork = async (taskId: string) => {
        const t = allTasks.find(x => x.id === taskId);
        const uList = await api.fetchAllUsers();
        const student = uList.find((u:User) => u.id === t?.assigneeId);
        if(!student?.walletAddress) return alert("Student wallet not connected!");

        try {
            const tx = await writeContractAsync({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'releasePayment', args: [taskId, student.walletAddress as `0x${string}`] });
            await api.approveTask(taskId, tx);
            refresh();
            alert("Payment Released & Blockcert Issued!");
        } catch (e) { console.error(e); }
    };

    const renderContent = () => {
        if (isLoading) return <div className="p-20 text-center font-black animate-pulse text-brand-primary uppercase">Syncing Protocol...</div>;
        if (!user && isGuest) return <div className="grid md:grid-cols-3 gap-8"><MarketplaceView user={null} tasks={allTasks} onApply={() => {}} onSubmitWork={() => {}} /></div>;
        if (!user) return <LoginForm onLogin={async (e, p) => { const u = await api.login(e, p); setUser(u); localStorage.setItem('microin_user', JSON.stringify(u)); }} onSignup={async (d) => { const u = await api.signup(d); setUser(u); localStorage.setItem('microin_user', JSON.stringify(u)); }} onGuest={() => setIsGuest(true)} />;

        if (user.role === 'employer') {
            if (employerTab === CompanyView.PostTask || editingTask) return <TaskForm initial={editingTask} onBack={() => {setEditingTask(null); setEmployerTab(CompanyView.Dashboard)}} onSave={handleSaveTask} />;
            const myT = allTasks.filter(t => t.employerId === user.id);
            return (
                <div className="space-y-12">
                    <div className="flex justify-between items-center bg-base-200 p-8 rounded-[2.5rem] border border-base-300 shadow-xl">
                        <h2 className="text-4xl font-black uppercase tracking-tighter">Employer Console</h2>
                        <button onClick={() => setEmployerTab(CompanyView.PostTask)} className="bg-brand-primary p-4 rounded-2xl shadow-lg hover:scale-110 transition-all text-white"><PlusCircleIcon className="w-8 h-8" /></button>
                    </div>
                    <div className="grid md:grid-cols-3 gap-8">
                        {['Applied', 'In Progress', 'Submitted'].map(status => (
                            <div key={status} className="bg-base-200 p-8 rounded-[3rem] border border-base-300 shadow-xl">
                                <h3 className="text-xs font-black uppercase text-content-200 mb-6 border-b border-base-100 pb-2 tracking-widest">{status}</h3>
                                {myT.filter(t => t.status === status).map(t => (
                                    <div key={t.id} className="bg-base-300 p-6 rounded-3xl mb-4 relative group border border-base-100">
                                        <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-all">
                                            <button onClick={() => setEditingTask(t)} className="p-1.5 bg-base-100 rounded-lg hover:text-brand-primary"><EditIcon /></button>
                                            <button onClick={() => api.deleteTask(t.id).then(refresh)} className="p-1.5 bg-base-100 rounded-lg hover:text-red-500"><TrashIcon /></button>
                                        </div>
                                        <p className="font-bold text-sm mb-6">{t.title}</p>
                                        <div className="space-y-3">
                                            {status === 'Applied' && <button onClick={() => api.acceptStudent(t.id).then(refresh)} className="w-full bg-brand-primary text-white text-[10px] py-2.5 rounded-xl font-black uppercase shadow-lg"><OnboardIcon className="w-4 h-4 mr-1 inline"/> Accept</button>}
                                            {status === 'In Progress' && t.paymentStatus === 'Unfunded' && <button onClick={() => handleFundEscrow(t.id, t.reward)} className="w-full bg-yellow-600 text-white text-[10px] py-2.5 rounded-xl font-black uppercase shadow-lg"><FundIcon className="w-4 h-4 mr-1 inline"/> Fund Escrow</button>}
                                            {status === 'In Progress' && t.paymentStatus === 'Escrowed' && <p className="text-[9px] font-black text-green-400 uppercase tracking-[0.2em] text-center italic">Escrow Secured</p>}
                                            {status === 'Submitted' && (
                                                <>
                                                    <a href={t.submissions?.[0]?.content} target="_blank" className="block text-center bg-base-100 py-2 rounded-xl text-[9px] font-black text-brand-secondary border border-base-200">VIEW LINK</a>
                                                    <button onClick={() => handleApproveWork(t.id)} className="w-full bg-green-600 text-white text-[10px] py-2.5 rounded-xl font-black uppercase shadow-lg"><VerifyIcon className="w-4 h-4 mr-1 inline"/> Verify & Pay</button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>
                    {/* ALL POSTED INTERNSHIPS CATALOG */}
                    <div className="bg-base-200 p-10 rounded-[3rem] border border-base-300">
                        <h3 className="text-xl font-black mb-8 uppercase tracking-tighter text-content-200">Total Internship Catalog</h3>
                        <div className="grid md:grid-cols-4 gap-6">
                            {myT.map(t => (
                                <div key={t.id} className="bg-base-300 p-6 rounded-3xl border border-base-100 flex flex-col justify-between hover:border-brand-primary transition-all">
                                    <p className="font-bold text-xs line-clamp-1">{t.title}</p>
                                    <div className="flex justify-between items-center mt-6">
                                        <span className={`text-[8px] font-black uppercase px-2 py-1 rounded bg-base-100 ${t.status === 'Completed' ? 'text-green-400' : 'text-cyan-400'}`}>{t.status}</span>
                                        <div className="flex gap-2">
                                            <button onClick={() => setEditingTask(t)}><EditIcon/></button>
                                            <button onClick={() => api.deleteTask(t.id).then(refresh)}><TrashIcon/></button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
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
                        <button key={l} onClick={() => setStudentTab(i)} className={`pb-5 px-1 text-sm font-black uppercase tracking-widest transition-all ${studentTab === i ? 'text-brand-primary border-b-4 border-brand-primary' : 'text-content-200'}`}>{l}</button>
                    ))}
                </nav>
                {studentTab === 0 && (
                    <div className="space-y-16">
                        {active.length > 0 && (
                            <section>
                                <h2 className="text-xl font-black mb-6 text-brand-secondary uppercase flex items-center"><SparklesIcon  /> My Tasks</h2>
                                <div className="grid md:grid-cols-3 gap-8">{active.map(t => <TaskCard key={t.id} task={t} user={user} onApply={(id:any) => api.applyToTask(id, user.id).then(refresh)} onSubmitWork={(id:any, link:any) => api.submitWork(id, {studentId: user.id, studentName: user.name, content: link}).then(refresh)} />)}</div>
                            </section>
                        )}
                        <section>
                            <h2 className="text-xl font-black mb-6 text-brand-primary uppercase flex items-center"><BriefcaseIcon  /> Marketplace</h2>
                            <div className="grid md:grid-cols-3 gap-8">{available.map(t => <TaskCard key={t.id} task={t} user={user} onApply={(id:any) => api.applyToTask(id, user.id).then(refresh)} onSubmitWork={() => {}} />)}</div>
                        </section>
                    </div>
                )}
                {studentTab === 1 && <div className="grid md:grid-cols-4 gap-6">{user.portfolio.map(n => <NftCard key={n.id} nft={n} />)}</div>}
                {studentTab === 2 && <ProfileEditor user={user} onUpdate={(d: any) => api.updateUser(user.id, d).then(setUser)} />}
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