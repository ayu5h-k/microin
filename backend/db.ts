import { User, Task } from './types';

export const users: User[] = [
  { 
    id: 'u1', 
    email: 'alex@student.com', 
    password: 'password123', 
    role: 'student', 
    name: 'Alex Johnson', 
    skills: ['React', 'Node.js', 'TypeScript', 'Solidity'], 
    walletAddress: '', 
    profilePic: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex',
    resumeUrl: 'https://gateway.pinata.cloud/ipfs/QmExampleResumeHash123',
    education: [
        { school: 'Metropolitan Tech University', degree: 'B.S. Computer Science', year: '2024' }
    ],
    portfolio: [
        { 
            id: 'cert-seed-1', 
            taskId: 't-pre-1', 
            taskTitle: 'Web3 Integration Study', 
            imageUrl: 'https://api.dicebear.com/7.x/identicon/svg?seed=t-pre-1', 
            issueDate: '2024-01-15',
            certificateData: {
                id: "urn:uuid:seed-cert-001",
                type: "Blockcert",
                issuer: "ChainInnovate",
                issuanceDate: "2024-01-15T10:00:00Z",
                recipientName: "Alex Johnson",
                recipientWallet: "0x000...000",
                taskTitle: "Web3 Integration Study",
                description: "Deep dive into blockchain connectivity.",
                verificationHash: "0x7d9f...seed_anchor"
            }
        }
    ] 
  },
  { 
    id: 'u2', 
    email: 'hr@innovate.com', 
    password: 'password123', 
    role: 'employer', 
    name: 'Innovate Inc.', 
    skills: [], 
    walletAddress: '', 
    education: [],
    portfolio: [],
    profilePic: 'https://api.dicebear.com/7.x/initials/svg?seed=II'
  },
  { 
    id: 'admin', 
    email: 'admin@microin.com', 
    password: 'password123', 
    role: 'admin', 
    name: 'System Admin', 
    skills: [], 
    walletAddress: '', 
    education: [],
    portfolio: [],
    profilePic: 'https://api.dicebear.com/7.x/bottts/svg?seed=Admin'
  }
];

export const tasks: Task[] = [
  { 
    id: 't1', 
    title: 'Fix Dashboard Bug', 
    company: 'Innovate Inc.', 
    employerId: 'u2', // Matches Innovate Inc user id
    description: 'Fix a UI alignment issue in the main dashboard that occurs on mobile devices.', 
    skills: ['CSS', 'React'], 
    reward: 100, 
    rewardToken: 'USDC', 
    status: 'Open', 
    submissions: [] 
  },
  { 
    id: 't2', 
    title: 'Smart Contract Audit', 
    company: 'Innovate Inc.', 
    employerId: 'u2', 
    description: 'Review our ERC-20 token contract for potential reentrancy vulnerabilities.', 
    skills: ['Solidity', 'Security'], 
    reward: 200, 
    rewardToken: 'USDC', 
    status: 'Applied', 
    applicantId: 'u1', // Student u1 has applied
    submissions: [] 
  },
  { 
    id: 't3', 
    title: 'API Documentation', 
    company: 'Innovate Inc.', 
    employerId: 'u2', 
    description: 'Write Swagger documentation for our existing Node.js REST API.', 
    skills: ['Node.js', 'Swagger'], 
    reward: 150, 
    rewardToken: 'USDC', 
    status: 'In Progress', 
    assigneeId: 'u1', // Student u1 is currently working on this
    submissions: [] 
  },
  { 
    id: 't4', 
    title: 'Frontend Unit Tests', 
    company: 'Innovate Inc.', 
    employerId: 'u2', 
    description: 'Write Vitest cases for the login and registration components.', 
    skills: ['Vitest', 'React'], 
    reward: 120, 
    rewardToken: 'USDC', 
    status: 'Submitted', 
    assigneeId: 'u1',
    submissions: [
        {
            studentId: 'u1',
            studentName: 'Alex Johnson',
            content: 'https://github.com/alex/microin-tests',
            submittedAt: '2024-03-20T10:00:00Z',
            status: 'Pending'
        }
    ] 
  }
];