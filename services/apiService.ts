import type { Task, User, Submission } from '../types';

const BACKEND_URL = 'http://localhost:3001/api';

/**
 * Standard response handler to parse JSON or throw errors based on status codes.
 */
const handleResponse = async (response: Response) => {
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'An unknown error occurred' }));
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }
    // Handle 204 No Content (like DELETE)
    if (response.status === 204) return null;
    return response.json();
}

// --- Auth Endpoints ---

/**
 * Authenticates an existing user via Email and Password
 */
export const login = async (email: string, password: string): Promise<User> => {
    const response = await fetch(`${BACKEND_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
    });
    return handleResponse(response);
};

/**
 * Registers a new user account (Student or Employer)
 */
export const signup = async (userData: { email: string; password?: string; name: string; role: string }): Promise<User> => {
    const response = await fetch(`${BACKEND_URL}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
    });
    return handleResponse(response);
};

// --- Task Endpoints ---

export const fetchTasks = async (): Promise<Task[]> => {
    const response = await fetch(`${BACKEND_URL}/tasks`);
    return handleResponse(response);
};

/**
 * Employer: Creates a new internship listing
 */
export const postTask = async (taskData: Omit<Task, 'id' | 'status' | 'submissions'>): Promise<Task> => {
    const response = await fetch(`${BACKEND_URL}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskData),
    });
    return handleResponse(response);
};

/**
 * Employer: Modifies an existing internship listing
 */
export const updateTask = async (taskId: string, taskData: Partial<Task>): Promise<Task> => {
    const response = await fetch(`${BACKEND_URL}/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskData),
    });
    return handleResponse(response);
};

/**
 * Employer: Deletes an internship listing
 */
export const deleteTask = async (taskId: string): Promise<void> => {
    const response = await fetch(`${BACKEND_URL}/tasks/${taskId}`, {
        method: 'DELETE',
    });
    return handleResponse(response);
};

/**
 * Student: Initial application for a task
 */
export const applyToTask = async (taskId: string, userId: string): Promise<Task> => {
    const response = await fetch(`${BACKEND_URL}/tasks/${taskId}/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
    });
    return handleResponse(response);
}

/**
 * Employer: Accepts a student's application (Moves status to In Progress)
 */
export const acceptStudent = async (taskId: string): Promise<Task> => {
    const response = await fetch(`${BACKEND_URL}/tasks/${taskId}/accept-student`, {
        method: 'POST',
    });
    return handleResponse(response);
};

/**
 * Student: Submits proof of work (link/content)
 */
export const submitWork = async (taskId: string, submission: Omit<Submission, 'submittedAt' | 'status'>): Promise<Task> => {
    const response = await fetch(`${BACKEND_URL}/tasks/${taskId}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submission),
    });
    return handleResponse(response);
};

/**
 * Employer: Final approval. Marks task as Completed and triggers NFT Minting logic.
 */
export const approveTask = async (taskId: string): Promise<{ task: Task, updatedUser: User }> => {
     const response = await fetch(`${BACKEND_URL}/tasks/${taskId}/approve`, {
        method: 'POST',
    });
    return handleResponse(response);
}


// --- User Endpoints ---

/**
 * Updates profile details (Education, Resume URL, Skills, Profile Pic)
 */
export const updateUser = async (userId: string, data: Partial<User>): Promise<User> => {
    const response = await fetch(`${BACKEND_URL}/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    return handleResponse(response);
};

export const fetchAllUsers = async (): Promise<User[]> => {
    const response = await fetch(`${BACKEND_URL}/users`);
    return handleResponse(response);
}

/**
 * Links a blockchain wallet address to the Email account
 */
export const linkWallet = async (userId: string, address: string): Promise<User> => {
    const response = await fetch(`${BACKEND_URL}/users/${userId}/link-wallet`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address }),
    });
    return handleResponse(response);
};


// --- AI Recommendations ---

export const getTaskRecommendations = async (skills: string[]): Promise<Task[]> => {
  if (skills.length === 0) return [];

  try {
    const response = await fetch(`${BACKEND_URL}/recommendations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ skills }),
    });
    return handleResponse(response);
  } catch (error) {
    console.error("AI Service Error:", error);
    return [];
  }
};