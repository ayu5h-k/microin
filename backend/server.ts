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

// --- WORKFLOW ROUTES ---

// Step 1: Student Apply
app.post('/api/tasks/:id/apply', (req, res) => {
    const t = tasks.find((x:any) => x.id === req.params.id);
    if (t) { t.status = 'Applied'; t.applicantId = req.body.userId; saveDB(); res.json(t); }
});

// Step 2: Employer Accept Student
app.post('/api/tasks/:id/accept-student', (req, res) => {
    const t = tasks.find((x:any) => x.id === req.params.id);
    if (t) { t.status = 'In Progress'; t.assigneeId = t.applicantId; saveDB(); res.json(t); }
});

// Step 3: Student Submit Link
app.post('/api/tasks/:id/submit', (req, res) => {
    const t = tasks.find((x:any) => x.id === req.params.id);
    if (t) {
        t.status = 'Submitted';
        t.submissions = [{ ...req.body, submittedAt: new Date().toISOString(), status: 'Pending' }];
        saveDB(); res.json(t);
    }
});

// Step 4: Employer Approve & Pay -> Create Blockcert
app.post('/api/tasks/:id/approve', (req, res) => {
    const t = tasks.find((x: any) => x.id === req.params.id);
    
    if (t && t.assigneeId) {
        t.status = 'Completed'; 
        t.paymentStatus = 'Released';
        
        // Find the student to give them the certificate
        const student = users.find((u: any) => u.id === t.assigneeId);
        
        if (student) {
            const cert = {
                id: `urn:uuid:${Date.now()}`,
                issuer: t.company,
                issuanceDate: new Date().toISOString(),
                recipientName: student.name,
                recipientWallet: student.walletAddress,
                taskTitle: t.title,
                description: t.description, // Ensure this exists
                verificationHash: req.body.txHash || 'sim_hash'
            };

            // Add to student's portfolio
            student.portfolio.unshift({
                id: `cert-${Date.now()}`,
                taskTitle: t.title,
                imageUrl: `https://api.dicebear.com/7.x/identicon/svg?seed=${t.id}`,
                issueDate: new Date().toISOString().split('T')[0],
                certificateData: cert
            });

            saveDB(); // Persistent save to database.json
            
            // Return BOTH the task and the updated student
            res.json({ task: t, updatedUser: student });
        }
    } else {
        res.status(404).send("Task or student not found");
    }
});

// --- AUTH & MISC ---
app.post('/api/auth/login', (req, res) => {
    const user = users.find((u:any) => u.email === req.body.email && u.password === req.body.password);
    if (user) { const { password, ...clean } = user; res.json(clean); } else res.status(401).send();
});

app.post('/api/auth/signup', (req, res) => {
    const { email, password, name, role } = req.body;
    if (users.find((u:any) => u.email === email)) return res.status(400).send();
    const newUser = { id: `u-${Date.now()}`, email, password, name, role, portfolio: [], skills: [], education: [], walletAddress: '', profilePic: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}` };
    users.push(newUser); saveDB(); res.json(newUser);
});

app.post('/api/tasks', (req, res) => {
    const newTask = { ...req.body, id: `t-${Date.now()}`, status: 'Open', paymentStatus: 'Unfunded', submissions: [] };
    tasks.unshift(newTask); saveDB(); res.status(201).json(newTask);
});

app.patch('/api/tasks/:id', (req, res) => {
    const idx = tasks.findIndex((t:any) => t.id === req.params.id);
    if (idx > -1) { tasks[idx] = { ...tasks[idx], ...req.body }; saveDB(); res.json(tasks[idx]); }
});

app.delete('/api/tasks/:id', (req, res) => {
    tasks = tasks.filter((t:any) => t.id !== req.params.id); saveDB(); res.status(204).send();
});

app.get('/api/tasks', (req, res) => res.json(tasks));
app.get('/api/users', (req, res) => res.json(users.map(({password, ...u}:any) => u)));
app.patch('/api/users/:id', (req, res) => {
    const idx = users.findIndex((u:any) => u.id === req.params.id);
    if (idx > -1) { users[idx] = { ...users[idx], ...req.body }; saveDB(); res.json(users[idx]); }
});
app.post('/api/users/:id/link-wallet', (req, res) => {
    const idx = users.findIndex((u:any) => u.id === req.params.id);
    if (idx > -1) { users[idx].walletAddress = req.body.address; saveDB(); res.json(users[idx]); }
});

app.listen(port, () => console.log(`🚀 Persistent Protocol at http://localhost:${port}`));