import type { Task, User } from '../types';

const BACKEND_URL = 'http://localhost:3001/api';

const handle = async (r: Response) => {
    if (!r.ok) {
        const err = await r.json().catch(() => ({ error: 'Error' }));
        throw new Error(err.error || 'Failed');
    }
    return r.status === 204 ? null : r.json();
};

export const login = (email: string, password: string) => fetch(`${BACKEND_URL}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) }).then(handle);
export const signup = (data: any) => fetch(`${BACKEND_URL}/auth/signup`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(handle);
export const fetchTasks = () => fetch(`${BACKEND_URL}/tasks`).then(handle);
export const fetchAllUsers = () => fetch(`${BACKEND_URL}/users`).then(handle);
export const postTask = (data: any) => fetch(`${BACKEND_URL}/tasks`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(handle);
export const updateTask = (id: string, data: any) => fetch(`${BACKEND_URL}/tasks/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(handle);
export const deleteTask = (id: string) => fetch(`${BACKEND_URL}/tasks/${id}`, { method: 'DELETE' }).then(handle);
export const applyToTask = (id: string, userId: string) => fetch(`${BACKEND_URL}/tasks/${id}/apply`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId }) }).then(handle);
export const acceptStudent = (id: string) => fetch(`${BACKEND_URL}/tasks/${id}/accept-student`, { method: 'POST' }).then(handle);
export const submitWork = (id: string, sub: any) => fetch(`${BACKEND_URL}/tasks/${id}/submit`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(sub) }).then(handle);

// FIXED: Now accepts txHash
export const approveTask = (id: string, txHash: string) => fetch(`${BACKEND_URL}/tasks/${id}/approve`, { 
    method: 'POST', 
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ txHash }) 
}).then(handle);

export const updateUser = (id: string, data: any) => fetch(`${BACKEND_URL}/users/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(handle);
export const linkWallet = (id: string, address: string) => fetch(`${BACKEND_URL}/users/${id}/link-wallet`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ address }) }).then(handle);
export const getTaskRecommendations = (skills: string[]) => fetch(`${BACKEND_URL}/recommendations`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ skills }) }).then(handle);