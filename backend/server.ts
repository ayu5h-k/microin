import express, { Request, Response } from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import type { Task, User, SkillNFT, Blockcert } from './types';
import { tasks as initialTasks, users as initialUsers } from './db';

const app = express();
const DB_FILE = path.join(__dirname, 'database.json');

const loadDB = () => {
    if (!fs.existsSync(DB_FILE)) fs.writeFileSync(DB_FILE, JSON.stringify({ users: initialUsers, tasks: initialTasks }, null, 2));
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
};
const saveDB = (u: User[], t: Task[]) => fs.writeFileSync(DB_FILE, JSON.stringify({ users: u, tasks: t }, null, 2));

let { users, tasks } = loadDB();

app.use(cors({ origin: '*' }));
app.use(express.json());

app.post('/api/auth/login', (req, res) => {
    const user = users.find((u:any) => u.email === req.body.email && u.password === req.body.password);
    if (user) { const { password, ...clean } = user; res.json(clean); } else res.status(401).send();
});

app.post('/api/auth/signup', (req, res) => {
    const { email, password, name, role } = req.body;
    if (users.find((u:any) => u.email === email)) return res.status(400).send();
    const newUser = { id: `u-${Date.now()}`, email, password, name, role, portfolio: [], skills: [], education: [], walletAddress: '', profilePic: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}` };
    users.push(newUser); saveDB(users, tasks); res.json(newUser);
});

app.post('/api/tasks', (req, res) => {
    const newTask = { ...req.body, id: `t-${Date.now()}`, status: 'Open', paymentStatus: 'Unfunded', submissions: [] };
    tasks.unshift(newTask); saveDB(users, tasks); res.status(201).json(newTask);
});

app.post('/api/tasks/:id/submit', (req, res) => {
    const t = tasks.find((x:any) => x.id === req.params.id);
    if (t) {
        t.status = 'Submitted';
        t.submissions = [{ ...req.body, submittedAt: new Date().toISOString(), status: 'Pending' }];
        saveDB(users, tasks); res.json(t);
    }
});

app.post('/api/tasks/:id/approve', (req, res) => {
    const t = tasks.find((x:any) => x.id === req.params.id);
    if (t && t.assigneeId) {
        t.status = 'Completed'; t.paymentStatus = 'Released';
        const student = users.find((u:any) => u.id === t.assigneeId);
        if (student) {
            const cert: Blockcert = { id: `urn:uuid:${Date.now()}`, issuer: t.company, issuanceDate: new Date().toISOString(), recipientName: student.name, recipientWallet: student.walletAddress, taskTitle: t.title, verificationHash: req.body.txHash };
            student.portfolio.unshift({ id: `cert-${Date.now()}`, taskTitle: t.title, imageUrl: `https://api.dicebear.com/7.x/identicon/svg?seed=${t.id}`, issueDate: new Date().toISOString().split('T')[0], certificateData: cert });
            saveDB(users, tasks); res.json({ task: t, updatedUser: student });
        }
    }
});

// Generic Handlers
app.patch('/api/tasks/:id', (req, res) => { const idx = tasks.findIndex((t:any) => t.id === req.params.id); tasks[idx] = { ...tasks[idx], ...req.body }; saveDB(users, tasks); res.json(tasks[idx]); });
app.delete('/api/tasks/:id', (req, res) => { tasks = tasks.filter((t:any) => t.id !== req.params.id); saveDB(users, tasks); res.status(204).send(); });
app.post('/api/tasks/:id/apply', (req, res) => { const t = tasks.find((x:any) => x.id === req.params.id); t.status = 'Applied'; t.applicantId = req.body.userId; saveDB(users, tasks); res.json(t); });
app.post('/api/tasks/:id/accept-student', (req, res) => { const t = tasks.find((x:any) => x.id === req.params.id); t.status = 'In Progress'; t.assigneeId = t.applicantId; saveDB(users, tasks); res.json(t); });
app.get('/api/tasks', (req, res) => res.json(tasks));
app.get('/api/users', (req, res) => res.json(users.map(({password, ...u}:any) => u)));
app.patch('/api/users/:id', (req, res) => { const idx = users.findIndex((u:any) => u.id === req.params.id); users[idx] = { ...users[idx], ...req.body }; saveDB(users, tasks); res.json(users[idx]); });
app.post('/api/users/:id/link-wallet', (req, res) => { const idx = users.findIndex((u:any) => u.id === req.params.id); users[idx].walletAddress = req.body.address; saveDB(users, tasks); res.json(users[idx]); });

app.listen(3001, () => console.log('🚀 Backend Active'));