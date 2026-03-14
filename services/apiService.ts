import type { Task, User, Submission } from '../types';

const BACKEND_URL = 'http://localhost:3001/api';

const handleResponse = async (response: Response) => {
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Request failed' }));
        throw new Error(errorData.error || `HTTP ${response.status}`);
    }
    return response.status === 204 ? null : response.json();
}

export const login = (email: string, password: string): Promise<User> => 
    fetch(`${BACKEND_URL}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) }).then(handleResponse);

export const signup = (userData: any): Promise<User> => 
    fetch(`${BACKEND_URL}/auth/signup`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(userData) }).then(handleResponse);

export const fetchTasks = (): Promise<Task[]> => fetch(`${BACKEND_URL}/tasks`).then(handleResponse);
export const fetchAllUsers = (): Promise<User[]> => fetch(`${BACKEND_URL}/users`).then(handleResponse);

export const postTask = (data: any): Promise<Task> => 
    fetch(`${BACKEND_URL}/tasks`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(handleResponse);

export const updateTask = (id: string, data: any): Promise<Task> => 
    fetch(`${BACKEND_URL}/tasks/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(handleResponse);

export const deleteTask = (id: string): Promise<void> => 
    fetch(`${BACKEND_URL}/tasks/${id}`, { method: 'DELETE' }).then(handleResponse);

export const applyToTask = (taskId: string, userId: string): Promise<Task> => 
    fetch(`${BACKEND_URL}/tasks/${taskId}/apply`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId }) }).then(handleResponse);

export const acceptStudent = (taskId: string): Promise<Task> => 
    fetch(`${BACKEND_URL}/tasks/${taskId}/accept-student`, { method: 'POST' }).then(handleResponse);

export const submitWork = (taskId: string, sub: any): Promise<Task> => 
    fetch(`${BACKEND_URL}/tasks/${taskId}/submit`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(sub) }).then(handleResponse);

export const approveTask = (taskId: string): Promise<{ task: Task, updatedUser: User }> => 
    fetch(`${BACKEND_URL}/tasks/${taskId}/approve`, { method: 'POST' }).then(handleResponse);

export const updateUser = (id: string, data: Partial<User>): Promise<User> => 
    fetch(`${BACKEND_URL}/users/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(handleResponse);

export const linkWallet = (id: string, address: string): Promise<User> => 
    fetch(`${BACKEND_URL}/users/${id}/link-wallet`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ address }) }).then(handleResponse);

export const getTaskRecommendations = (skills: string[]): Promise<Task[]> => 
    fetch(`${BACKEND_URL}/recommendations`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ skills }) }).then(handleResponse);