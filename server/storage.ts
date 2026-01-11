import { 
  type User, 
  type InsertUser, 
  type Proposal, 
  type InsertProposal, 
  type Deployment, 
  type InsertDeployment,
  type ScanLog,
  type InsertScanLog,
  type AIAgentVote,
  type ProposalStatus
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getProposals(): Promise<Proposal[]>;
  getProposal(id: string): Promise<Proposal | undefined>;
  createProposal(proposal: InsertProposal): Promise<Proposal>;
  updateProposal(id: string, updates: Partial<Proposal>): Promise<Proposal | undefined>;
  addVoteToProposal(id: string, vote: AIAgentVote): Promise<Proposal | undefined>;
  
  getDeployments(): Promise<Deployment[]>;
  getDeployment(id: string): Promise<Deployment | undefined>;
  createDeployment(deployment: InsertDeployment): Promise<Deployment>;
  
  getScanLogs(): Promise<ScanLog[]>;
  createScanLog(log: InsertScanLog): Promise<ScanLog>;
  
  getStats(): Promise<{ totalDeployments: number; pendingProposals: number; lastScan: string }>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private proposals: Map<string, Proposal>;
  private deployments: Map<string, Deployment>;
  private scanLogs: Map<string, ScanLog>;
  private lastScan: Date;

  constructor() {
    this.users = new Map();
    this.proposals = new Map();
    this.deployments = new Map();
    this.scanLogs = new Map();
    this.lastScan = new Date();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getProposals(): Promise<Proposal[]> {
    return Array.from(this.proposals.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getProposal(id: string): Promise<Proposal | undefined> {
    return this.proposals.get(id);
  }

  async createProposal(insertProposal: InsertProposal): Promise<Proposal> {
    const id = randomUUID();
    const now = new Date();
    const proposal: Proposal = {
      ...insertProposal,
      id,
      votes: [],
      status: "pending",
      consensusReached: false,
      deploymentTxHash: null,
      fourMemeUrl: null,
      createdAt: now,
      updatedAt: now,
    };
    this.proposals.set(id, proposal);
    return proposal;
  }

  async updateProposal(id: string, updates: Partial<Proposal>): Promise<Proposal | undefined> {
    const proposal = this.proposals.get(id);
    if (!proposal) return undefined;
    
    const updated: Proposal = {
      ...proposal,
      ...updates,
      updatedAt: new Date(),
    };
    this.proposals.set(id, updated);
    return updated;
  }

  async addVoteToProposal(id: string, vote: AIAgentVote): Promise<Proposal | undefined> {
    const proposal = this.proposals.get(id);
    if (!proposal) return undefined;
    
    const votes = [...(proposal.votes || []), vote];
    const approvedCount = votes.filter(v => v.approved).length;
    const consensusReached = approvedCount >= 3;
    
    let status: ProposalStatus = "pending";
    if (votes.length >= 4) {
      status = consensusReached ? "approved" : "rejected";
    }
    
    const updated: Proposal = {
      ...proposal,
      votes,
      consensusReached,
      status,
      updatedAt: new Date(),
    };
    this.proposals.set(id, updated);
    return updated;
  }

  async getDeployments(): Promise<Deployment[]> {
    return Array.from(this.deployments.values()).sort(
      (a, b) => new Date(b.deployedAt).getTime() - new Date(a.deployedAt).getTime()
    );
  }

  async getDeployment(id: string): Promise<Deployment | undefined> {
    return this.deployments.get(id);
  }

  async createDeployment(insertDeployment: InsertDeployment): Promise<Deployment> {
    const id = randomUUID();
    const deployment: Deployment = {
      ...insertDeployment,
      id,
      deployedAt: new Date(),
    };
    this.deployments.set(id, deployment);
    return deployment;
  }

  async getScanLogs(): Promise<ScanLog[]> {
    return Array.from(this.scanLogs.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async createScanLog(insertLog: InsertScanLog): Promise<ScanLog> {
    const id = randomUUID();
    const log: ScanLog = {
      ...insertLog,
      id,
      createdAt: new Date(),
    };
    this.scanLogs.set(id, log);
    this.lastScan = new Date();
    return log;
  }

  async getStats(): Promise<{ totalDeployments: number; pendingProposals: number; lastScan: string }> {
    const proposals = Array.from(this.proposals.values());
    const pendingProposals = proposals.filter(p => p.status === "pending").length;
    
    return {
      totalDeployments: this.deployments.size,
      pendingProposals,
      lastScan: this.lastScan.toISOString(),
    };
  }
}

export const storage = new MemStorage();
