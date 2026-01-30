export type UserRole = 'student' | 'employer' | 'admin';

// NEW: Structure for Education details
export interface Education {
  school: string;
  degree: string;
  year: string;
}

// Submissions linked to specific students
export interface Submission {
  studentId: string;
  studentName: string;
  content: string; // The link (GitHub, Drive, etc.) or text submission
  submittedAt: string;
  status: 'Pending' | 'Approved';
}

export interface SkillNFT {
  id: string;
  taskId: string;
  taskTitle: string;
  imageUrl: string;
  issueDate: string;
}

export interface Task {
  id: string;
  title: string;
  company: string;
  employerId: string; 
  description: string;
  skills: string[];
  reward: number;
  rewardToken: string;
  /**
   * New Professional Workflow:
   * Open: Waiting for applicants
   * Applied: Student applied, Employer is reviewing their profile
   * In Progress: Employer accepted student, student is working
   * Submitted: Student uploaded their work, waiting for final approval
   * Completed: Task finished, NFT minted
   */
  status: 'Open' | 'Applied' | 'In Progress' | 'Submitted' | 'Completed';
  applicantId?: string; // ID of the student who just applied
  assigneeId?: string;  // ID of the student chosen to do the work
  submissions: Submission[];
}

export interface User {
  id: string;
  walletAddress: string;
  email: string;
  password?: string;
  role: UserRole;
  name: string;
  skills: string[];
  portfolio: SkillNFT[];
  // NEW: Profile enhancement fields
  education: Education[];
  resumeUrl?: string;   // Link to hosted resume
  profilePic?: string;  // URL to profile image
}

export enum StudentView { 
  Marketplace, 
  Portfolio,
  ProfileEditor // Added for the new profile features
}

export enum CompanyView { 
  Dashboard, 
  PostTask,
  EditTask // Added for CRUD support
}