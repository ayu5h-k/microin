import express, { Request, Response } from 'express';
import cors from 'cors';
import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from "@google/genai";
import type { Task, User, SkillNFT, Blockcert } from './types';
import { tasks as initialTasks, users as initialUsers } from './db';

const app = express();
const port = 3001;
const DB_FILE = path.join(__dirname, 'database.json');

const loadDB = () => {
    if (!fs.existsSync(DB_FILE)) fs.writeFileSync(DB_FILE, JSON.stringify({ users: initialUsers, tasks: initialTasks }, null, 2));
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
};
const saveDB = () => fs.writeFileSync(DB_FILE, JSON.stringify({ users, tasks }, null, 2));

let { users, tasks } = loadDB();

app.use(cors({ origin: '*' }));
app.use(express.json());

const apiKey = process.env.API_KEY || "";
const genAI = apiKey ? new GoogleGenAI({ apiKey }) : null;

// --- AUTH ---
app.post('/api/auth/login', (req, res) => {
    const user = users.find((u:any) => u.email === req.body.email && u.password === req.body.password);
    if (user) { const { password, ...clean } = user; res.json(clean); } 
    else res.status(401).json({ error: "Invalid email or password" });
});

app.post('/api/auth/signup', (req, res) => {
    const { email, password, name, role } = req.body;
    if (users.find((u:any) => u.email === email)) return res.status(400).json({ error: "Account already exists" });
    const newUser = { 
        id: `u-${Date.now()}`, email, password, name, role, 
        portfolio: [], skills: [], education: [], walletAddress: '',
        profilePic: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`
    };
    users.push(newUser); saveDB(); res.json(newUser);
});

// --- WORKFLOW & CRUD ---
app.post('/api/tasks', (req, res) => {
    const newTask = { ...req.body, id: `t-${Date.now()}`, status: 'Open', submissions: [] };
    tasks.unshift(newTask); saveDB(); res.status(201).json(newTask);
});

app.patch('/api/tasks/:id', (req, res) => {
    const idx = tasks.findIndex((t:any) => t.id === req.params.id);
    if (idx > -1) { tasks[idx] = { ...tasks[idx], ...req.body }; saveDB(); res.json(tasks[idx]); }
});

app.delete('/api/tasks/:id', (req, res) => {
    tasks = tasks.filter((t:any) => t.id !== req.params.id); saveDB(); res.status(204).send();
});

app.post('/api/tasks/:id/apply', (req, res) => {
    const t = tasks.find((x:any) => x.id === req.params.id);
    if (t) { t.status = 'Applied'; t.applicantId = req.body.userId; saveDB(); res.json(t); }
});

app.post('/api/tasks/:id/accept-student', (req, res) => {
    const t = tasks.find((x:any) => x.id === req.params.id);
    if (t) { t.status = 'In Progress'; t.assigneeId = t.applicantId; saveDB(); res.json(t); }
});

app.post('/api/tasks/:id/submit', (req, res) => {
    const t = tasks.find((x:any) => x.id === req.params.id);
    if (t) { t.status = 'Submitted'; t.submissions = [{ ...req.body, submittedAt: new Date().toISOString(), status: 'Pending' }]; saveDB(); res.json(t); }
});

app.post('/api/tasks/:id/approve', (req, res) => {
    const t = tasks.find((x:any) => x.id === req.params.id);
    if (t && t.assigneeId) {
        t.status = 'Completed';
        const student = users.find((u:any) => u.id === t.assigneeId);
        if (student) {
            const cert: Blockcert = {
                id: `urn:uuid:${Date.now()}`, type: "Blockcert", issuer: t.company, issuanceDate: new Date().toISOString(),
                recipientName: student.name, recipientWallet: student.walletAddress, taskTitle: t.title,
                description: t.description, verificationHash: `0x${Math.random().toString(16).slice(2, 42)}`
            };
            student.portfolio.unshift({
                id: `cert-${Date.now()}`, taskId: t.id, taskTitle: t.title,
                imageUrl: `https://api.dicebear.com/7.x/identicon/svg?seed=${t.id}`,
                issueDate: new Date().toISOString().split('T')[0], certificateData: cert
            });
            saveDB(); res.json({ task: t, updatedUser: student });
        }
    }
});

app.patch('/api/users/:id', (req, res) => {
    const idx = users.findIndex((u:any) => u.id === req.params.id);
    if (idx > -1) { users[idx] = { ...users[idx], ...req.body }; saveDB(); res.json(users[idx]); }
});

app.get('/api/tasks', (req, res) => res.json(tasks));
app.get('/api/users', (req, res) => res.json(users.map(({password, ...u}:any) => u)));

app.post('/api/recommendations', async (req, res) => {
    if (!genAI) return res.json([]);
    try {
        const model = (genAI as any).getGenerativeModel({ model: "gemini-1.5-flash" });
        const result = await model.generateContent(`Return JSON array of 3 internships for skills: ${req.body.skills.join(',')}`);
        let text = result.response.text();
        if (text.includes("```json")) text = text.split("```json")[1].split("```")[0];
        res.json(JSON.parse(text));
    } catch (e) { res.json([]); }
});

app.listen(port, () => console.log(`🚀 Persistent Backend running at ${port}`));