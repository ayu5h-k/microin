export type UserRole = 'student' | 'employer' | 'admin';

export interface Education {
  school: string;
  degree: string;
  year: string;
}

export interface Blockcert {
  id: string;
  type: string;
  issuer: string;
  issuanceDate: string;
  recipientName: string;
  recipientWallet: string;
  taskTitle: string;
  description: string;
  verificationHash: string;
}

export interface SkillNFT {
  id: string;
  taskId: string;
  taskTitle: string;
  imageUrl: string;
  issueDate: string;
  certificateData: Blockcert; 
}

export interface Submission {
  studentId: string;
  studentName: string;
  content: string; 
  submittedAt: string;
  status: 'Pending' | 'Approved';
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
  status: 'Open' | 'Applied' | 'In Progress' | 'Submitted' | 'Completed';
  applicantId?: string; 
  assigneeId?: string; 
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
  education: Education[];
  resumeUrl?: string;
  profilePic?: string;
}

export enum StudentView { Marketplace, Portfolio, ProfileEditor }
export enum CompanyView { Dashboard, PostTask }