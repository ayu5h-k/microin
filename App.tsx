import * as React from 'react';
import { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import TaskCard from './components/TaskCard';
import NftCard from './components/NftCard';
import { LoginForm } from './components/LoginForm';
import ProfileEditor from './components/profileEditor';
import { StudentView, CompanyView } from './types';
import type { Task, User } from './types';
import * as api from './services/apiService';
import { PlusCircleIcon, SparklesIcon, BriefcaseIcon } from './components/icons';
// Added useDisconnect to the import list
import { useAccount, useDisconnect } from 'wagmi';

// --- Sub-Components ---

const MarketplaceView: React.FC<{ 
  user: User | null; 
  tasks: Task[]; 
  onApply: (id: string) => void;
  onSubmitWork: (id: string, link: string) => void; 
}> = ({ user, tasks, onApply, onSubmitWork }) => {
    const [recommendedTasks, setRecommendedTasks] = useState<Task[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    const fetchRecommendations = useCallback(async () => {
        if (user?.role === 'student' && user.skills.length > 0) {
            setIsLoading(true);
            try {
                const recommended = await api.getTaskRecommendations(user.skills);
                setRecommendedTasks(recommended.filter(rec => !tasks.some(t => t.id === rec.id)));
            } catch (e) { console.error(e); } 
            finally { setIsLoading(false); }
        }
    }, [user, tasks]);

    useEffect(() => { fetchRecommendations(); }, [fetchRecommendations]);

    return (
        <div className="space-y-12">
            {user?.role === 'student' && user.skills.length > 0 && (
                <section>
                    <div className="flex items-center mb-6">
                        <SparklesIcon className="h-6 w-6 text-brand-secondary mr-3" />
                        <h2 className="text-2xl font-black">Matched For Your Skills</h2>
                    </div>
                    {isLoading ? <div className="h-40 bg-base-200 animate-pulse rounded-3xl" /> : 
                    <div className="grid md:grid-cols-3 gap-8">
                        {recommendedTasks.map(t => (
                            <TaskCard key={t.id} task={t} user={user} onApply={onApply} isRecommended />
                        ))}
                    </div>}
                </section>
            )}

            <section>
                <div className="flex items-center mb-6">
                    <BriefcaseIcon className="h-6 w-6 text-brand-primary mr-3" />
                    <h2 className="text-2xl font-black">{user ? "Active Marketplace" : "Public Internship Listings"}</h2>
                </div>
                <div className="grid md:grid-cols-3 gap-8">
                    {tasks.filter(t => t.status !== 'Completed').map(t => (
                        <TaskCard 
                            key={t.id} 
                            task={t} 
                            user={user} 
                            onApply={onApply} 
                            onSubmitWork={onSubmitWork}
                        />
                    ))}
                </div>
            </section>
        </div>
    );
};

const AdminDashboard: React.FC<{ tasks: Task[] }> = ({ tasks }) => {
    const [users, setUsers] = useState<User[]>([]);
    useEffect(() => { api.fetchAllUsers().then(setUsers); }, []);

    return (
        <div className="space-y-8">
            <h2 className="text-4xl font-black">System Administration</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="bg-base-200 p-6 rounded-3xl border border-base-300">
                    <p className="text-xs font-bold text-content-200 uppercase">Users</p>
                    <p className="text-3xl font-black">{users.length}</p>
                </div>
                <div className="bg-base-200 p-6 rounded-3xl border border-base-300">
                    <p className="text-xs font-bold text-content-200 uppercase">Total Tasks</p>
                    <p className="text-3xl font-black">{tasks.length}</p>
                </div>
            </div>
            <div className="bg-base-200 rounded-3xl p-8 border border-base-300">
                <h3 className="font-bold mb-4 uppercase text-sm tracking-widest">Global User Registry</h3>
                <div className="divide-y divide-base-100">
                    {users.map(u => (
                        <div key={u.id} className="py-3 flex justify-between text-sm">
                            <span className="font-bold">{u.name}</span>
                            <span className="text-brand-primary uppercase text-[10px] font-black">{u.role}</span>
                        </div>
                    ))}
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
    const [activeView, setActiveView] = useState<number>(0);
    const [editingTask, setEditingTask] = useState<Task | null>(null);

    const { address, isConnected } = useAccount();
    
    // NEW: Destructure the disconnect function from wagmi
    const { disconnect } = useDisconnect();

    const loadData = useCallback(async () => {
        try {
            const tasks = await api.fetchTasks();
            setAllTasks(tasks);
        } finally { setIsLoading(false); }
    }, []);

    useEffect(() => { loadData(); }, [loadData]);

    // Wallet Linking
    useEffect(() => {
        if (isConnected && address && user && !user.walletAddress) {
            api.linkWallet(user.id, address).then(updated => setUser(updated));
        }
    }, [isConnected, address, user]);

    // Handlers
    const handleLogin = async (e: string, p: string) => setUser(await api.login(e, p));
    const handleSignup = async (data: any) => setUser(await api.signup(data));
    
    // UPDATED: Disconnect the wallet when the user logs out
    const handleLogout = () => { 
        disconnect(); // This forces the wallet to disconnect from the site
        setUser(null); 
        setIsGuest(false); 
    };

    const handleApply = async (taskId: string) => {
        if (!user) return;
        await api.applyToTask(taskId, user.id);
        await loadData();
        alert("Applied! Wait for the employer to accept your profile.");
    };

    const handleAcceptStudent = async (taskId: string) => {
        await api.acceptStudent(taskId);
        await loadData();
        alert("Student accepted! Task is now In Progress.");
    };

    const handleSubmitWork = async (taskId: string, link: string) => {
        if (!user) return;
        await api.submitWork(taskId, { studentId: user.id, studentName: user.name, content: link });
        await loadData();
        alert("Work submitted! Waiting for employer verification.");
    };

    const handleApproveWork = async (taskId: string) => {
        const res = await api.approveTask(taskId);
        await loadData();
        if (user?.id === res.updatedUser.id) setUser(res.updatedUser);
        alert("Verification complete. SkillNFT issued!");
    };

    const handleDeleteTask = async (id: string) => {
        if (window.confirm("Delete this internship?")) {
            await api.deleteTask(id);
            await loadData();
        }
    };

    const handleSaveTask = async (data: any) => {
        if (editingTask) {
            await api.updateTask(editingTask.id, data);
        } else {
            await api.postTask({ ...data, employerId: user?.id, company: user?.name, submissions: [], status: 'Open' });
        }
        setEditingTask(null);
        setActiveView(CompanyView.Dashboard);
        await loadData();
    };

    const renderContent = () => {
        if (isLoading) return <div className="text-center py-20 animate-pulse text-2xl font-black">SYNCING WITH PROTOCOL...</div>;
        if (isGuest && !user) return <MarketplaceView user={null} tasks={allTasks} onApply={() => {}} onSubmitWork={() => {}} />;
        if (!user) return <LoginForm onLogin={handleLogin} onSignup={handleSignup} onGuest={() => setIsGuest(true)} />;

        // 1. ADMIN
        if (user.role === 'admin') return <AdminDashboard tasks={allTasks} />;

        // 2. EMPLOYER
        if (user.role === 'employer') {
            if (activeView === 1 || editingTask) return (
                <div className="max-w-2xl mx-auto bg-base-200 p-10 rounded-[3rem] border border-base-300">
                    <h2 className="text-3xl font-black mb-8 uppercase tracking-tighter">{editingTask ? 'Edit Internship' : 'Launch Internship'}</h2>
                    <form onSubmit={(e: any) => {
                        e.preventDefault();
                        handleSaveTask({
                            title: e.target.title.value,
                            description: e.target.desc.value,
                            skills: e.target.skills.value.split(','),
                            reward: Number(e.target.reward.value),
                            rewardToken: 'USDC'
                        });
                    }} className="space-y-4">
                        <input name="title" defaultValue={editingTask?.title} placeholder="Internship Title" className="w-full bg-base-300 p-4 rounded-2xl outline-none" required />
                        <textarea name="desc" defaultValue={editingTask?.description} placeholder="Detailed Description" className="w-full bg-base-300 p-4 rounded-2xl outline-none" rows={4} required />
                        <input name="skills" defaultValue={editingTask?.skills.join(',')} placeholder="Skills Required (comma separated)" className="w-full bg-base-300 p-4 rounded-2xl outline-none" required />
                        <input name="reward" defaultValue={editingTask?.reward} type="number" placeholder="Bounty Amount (USDC)" className="w-full bg-base-300 p-4 rounded-2xl outline-none" required />
                        <div className="flex justify-end gap-4 pt-6">
                            <button type="button" onClick={() => {setEditingTask(null); setActiveView(0);}}>Cancel</button>
                            <button type="submit" className="bg-brand-primary px-10 py-3 rounded-2xl font-black text-white uppercase shadow-lg shadow-brand-primary/20">Confirm Listing</button>
                        </div>
                    </form>
                </div>
            );

            return (
                <div className="space-y-10">
                    <div className="flex justify-between items-center">
                        <h2 className="text-4xl font-black">Management</h2>
                        <button onClick={() => setActiveView(1)} className="bg-brand-primary px-8 py-3 rounded-2xl font-black flex items-center shadow-lg shadow-brand-primary/20 hover:scale-105 transition-all">
                            <PlusCircleIcon className="h-5 w-5 mr-2" /> New Internship
                        </button>
                    </div>
                    <div className="grid md:grid-cols-3 gap-8">
                        {['Applied', 'In Progress', 'Submitted', 'Open', 'Completed'].map(status => (
                            <div key={status} className="bg-base-200 p-6 rounded-[2.5rem] border border-base-300 shadow-xl">
                                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-content-200 mb-6 border-b border-base-100 pb-4">{status}</h3>
                                <div className="space-y-4">
                                    {allTasks.filter(t => t.status === status && t.employerId === user.id).map(t => (
                                        <div key={t.id} className="bg-base-300 p-5 rounded-3xl border border-base-100 group relative transition-all hover:border-brand-primary/30">
                                            <p className="font-bold text-sm">{t.title}</p>
                                            <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button onClick={() => setEditingTask(t)} className="p-1 hover:text-brand-primary text-xs">✎</button>
                                                <button onClick={() => handleDeleteTask(t.id)} className="p-1 hover:text-red-500 text-xs">✕</button>
                                            </div>
                                            {status === 'Applied' && <button onClick={() => handleAcceptStudent(t.id)} className="w-full bg-brand-primary mt-4 py-2 rounded-xl text-[10px] font-black uppercase shadow-md">Accept Applicant</button>}
                                            {status === 'Submitted' && <button onClick={() => handleApproveWork(t.id)} className="w-full bg-green-600 mt-4 py-2 rounded-xl text-[10px] font-black uppercase shadow-md">Verify & Pay</button>}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            );
        }

        // 3. STUDENT
        return (
            <div>
                <nav className="flex space-x-8 border-b border-base-300 mb-10">
                    {['Marketplace', 'My Portfolio', 'Profile Settings'].map((v, i) => (
                        <button key={v} onClick={() => setActiveView(i)} className={`pb-4 px-2 text-lg font-black transition-all ${activeView === i ? 'text-brand-primary border-b-4 border-brand-primary' : 'text-content-200'}`}>
                            {v}
                        </button>
                    ))}
                </nav>
                {activeView === 0 && <MarketplaceView user={user} tasks={allTasks} onApply={handleApply} onSubmitWork={handleSubmitWork} />}
                {activeView === 1 && (
                    <div className="max-w-5xl mx-auto">
                        <h2 className="text-3xl font-black mb-8">Verified Credentials</h2>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                            {user.portfolio.map(nft => <NftCard key={nft.id} nft={nft} />)}
                        </div>
                    </div>
                )}
                {activeView === 2 && <ProfileEditor user={user} onUpdate={(d) => api.updateUser(user.id, d).then(setUser)} />}
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-base-100 text-content-100">
            <Header user={user} isGuest={isGuest} onLogout={handleLogout} />
            <main className="container mx-auto px-6 py-10">
                {renderContent()}
            </main>
            <footer className="border-t border-base-300 py-10 mt-20 text-center text-[10px] font-black text-content-200 uppercase tracking-[0.4em]">
                MICROIN PROTOCOL &copy; {new Date().getFullYear()} — Immutable Proof of Skill
            </footer>
        </div>
    );
};

export default App;