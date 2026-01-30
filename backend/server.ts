// --- Imports ---
import express, { Request, Response } from 'express';
import cors from 'cors';
import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from "@google/genai";
import type { Task, User, SkillNFT } from './types';
import { tasks as initialTasks, users as initialUsers } from './db';

const app = express();
const port = 3001;

// --- DATABASE PERSISTENCE CONFIG ---
const DB_FILE = path.join(__dirname, 'database.json');

// Initialize local database file if it doesn't exist
const initDB = () => {
    if (!fs.existsSync(DB_FILE)) {
        // We ensure initial users and tasks have the correct structure
        const initialData = { users: initialUsers, tasks: initialTasks };
        fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
        console.log("📁 Database file initialized.");
    }
};

const getDB = (): { users: User[], tasks: Task[] } => {
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(data);
};

const persistData = (updatedUsers: User[], updatedTasks: Task[]) => {
    fs.writeFileSync(DB_FILE, JSON.stringify({ users: updatedUsers, tasks: updatedTasks }, null, 2));
};

initDB();
// Load working data into local variables
let { users, tasks } = getDB();

// --- Middleware ---
app.use(cors({ origin: '*' }));
app.use(express.json());

// --- Gemini AI Setup ---
const apiKey = process.env.API_KEY || "";
const genAI = apiKey ? new GoogleGenAI({ apiKey }) : null;

// --- AUTH ROUTES ---

app.post('/api/auth/login', (req: Request, res: Response) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email && u.password === password);
  
  if (user) {
    const { password: _, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } else {
    res.status(401).json({ error: 'Invalid email or password' });
  }
});

app.post('/api/auth/signup', (req: Request, res: Response) => {
    const { email, password, name, role } = req.body;

    if (users.find(u => u.email === email)) {
        return res.status(400).json({ error: 'User already exists' });
    }

    const newUser: User = { 
        id: `u-${Date.now()}`, 
        email, 
        password, // This is now correctly saved to the array
        name, 
        role, 
        skills: [], 
        portfolio: [], 
        education: [], 
        walletAddress: '', 
        profilePic: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
        resumeUrl: ''
    };

    users.push(newUser);
    persistData(users, tasks); // Save to database.json immediately

    const { password: _, ...userWithoutPassword } = newUser;
    res.status(201).json(userWithoutPassword);
});

// --- USER PROFILE ROUTES ---

app.get('/api/users', (req: Request, res: Response) => {
  res.json(users.map(({ password, ...u }) => u));
});

// Req 1: Profile Updates
app.patch('/api/users/:id', (req: Request, res: Response) => {
    const userIndex = users.findIndex(u => u.id === req.params.id);
    if (userIndex > -1) {
        users[userIndex] = { ...users[userIndex], ...req.body };
        persistData(users, tasks);
        res.json(users[userIndex]);
    } else res.status(404).send();
});

app.post('/api/users/:id/link-wallet', (req: Request, res: Response) => {
  const userIndex = users.findIndex(u => u.id === req.params.id);
  if (userIndex > -1) {
    users[userIndex].walletAddress = req.body.address;
    persistData(users, tasks);
    res.json(users[userIndex]);
  } else res.status(404).send();
});

// --- TASK CRUD (Requirement #3) ---

app.get('/api/tasks', (req: Request, res: Response) => res.json(tasks));

app.post('/api/tasks', (req: Request, res: Response) => {
  const newTask: Task = { ...req.body, id: `task-${Date.now()}`, status: 'Open', submissions: [] };
  tasks.unshift(newTask);
  persistData(users, tasks);
  res.status(201).json(newTask);
});

app.patch('/api/tasks/:id', (req: Request, res: Response) => {
    const idx = tasks.findIndex(t => t.id === req.params.id);
    if (idx > -1) {
        tasks[idx] = { ...tasks[idx], ...req.body };
        persistData(users, tasks);
        res.json(tasks[idx]);
    } else res.status(404).send();
});

app.delete('/api/tasks/:id', (req: Request, res: Response) => {
    tasks = tasks.filter(t => t.id !== req.params.id);
    persistData(users, tasks);
    res.status(204).send();
});

// --- WORKFLOW LOGIC (Requirement #2) ---

// Step 1: Student applies
app.post('/api/tasks/:id/apply', (req: Request, res: Response) => {
  const task = tasks.find(t => t.id === req.params.id);
  if (task) {
    task.status = 'Applied';
    task.applicantId = req.body.userId;
    persistData(users, tasks);
    res.json(task);
  } else res.status(404).send();
});

// Step 2: Employer accepts student
app.post('/api/tasks/:id/accept-student', (req: Request, res: Response) => {
    const task = tasks.find(t => t.id === req.params.id);
    if (task && task.applicantId) {
        task.status = 'In Progress';
        task.assigneeId = task.applicantId; 
        persistData(users, tasks);
        res.json(task);
    } else res.status(400).send();
});

// Step 3: Student submits work
app.post('/api/tasks/:id/submit', (req: Request, res: Response) => {
  const task = tasks.find(t => t.id === req.params.id);
  if (task) {
    task.status = 'Submitted';
    task.submissions.push({
      studentId: req.body.studentId,
      studentName: req.body.studentName,
      content: req.body.content,
      submittedAt: new Date().toISOString(),
      status: 'Pending'
    });
    persistData(users, tasks);
    res.json(task);
  } else res.status(404).send();
});

// Step 4: Employer approves work & Mints NFT
app.post('/api/tasks/:id/approve', (req: Request, res: Response) => {
  const tIdx = tasks.findIndex(t => t.id === req.params.id);
  if (tIdx > -1) {
    const task = tasks[tIdx];
    task.status = 'Completed';
    const uIdx = users.findIndex(u => u.id === task.assigneeId);
    if (uIdx > -1) {
      const newNft: SkillNFT = {
        id: `nft-${Date.now()}`, taskId: task.id, taskTitle: task.title,
        imageUrl: `https://picsum.photos/seed/${task.id}/500/500`,
        issueDate: new Date().toISOString().split('T')[0],
      };
      users[uIdx].portfolio.unshift(newNft);
      persistData(users, tasks);
      return res.json({ task, updatedUser: users[uIdx] });
    }
  }
  res.status(404).send();
});

// --- AI RECOMMENDATIONS ---
app.post('/api/recommendations', async (req: Request, res: Response) => {
  if (!genAI) return res.status(503).json({ error: "AI not configured" });
  const { skills } = req.body;
  const prompt = `Student skills: [${skills.join(', ')}]. Generate 3 internships for MICROIN. Return JSON array with keys: id, title, company, description, skills (array), reward, rewardToken (USDC), status ('Open').`;
  
  try {
    const model = (genAI as any).getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent(prompt);
    let jsonText = result.response.text().trim();
    if (jsonText.startsWith("```json")) jsonText = jsonText.substring(7, jsonText.length - 3).trim();
    res.json(JSON.parse(jsonText));
  } catch (error) { 
    console.error("AI Error:", error);
    res.status(500).json([]); 
  }
});

app.listen(port, () => console.log(`✅ Persistent Server running at http://localhost:${port}`));