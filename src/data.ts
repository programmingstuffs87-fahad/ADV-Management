import type { Client, Case, TimelineEvent, Hearing, Document, Task, Payment, Expense, TeamMember, Notification } from './types';

export const COURTS = [
  'Peshawar High Court',
  'District & Sessions Court Peshawar',
  'Civil Court Peshawar',
  'Family Court Peshawar',
  'Additional District & Sessions Court',
  'Banking Court Peshawar',
  'Labour Court Peshawar',
  'Administrative Court KPK',
];

export const JUDGES = [
  'Justice Qaisar Rashid Khan',
  'Justice Roohul Amin Khan',
  'Justice Shakeel Ahmad',
  'Justice Waqar Ahmad Seth',
  'Mr. Amanullah Khan',
  'Mr. Zahir Shah',
  'Ms. Nusrat Parveen',
  'Mr. Faisal Zaman Khan',
  'Mr. Tariq Mehmood',
  'Mr. Imtiaz Ali Shah',
];

export const clients: Client[] = [];

export const cases: Case[] = [];

export const hearings: Hearing[] = [];

export const documents: Document[] = [];

export const tasks: Task[] = [];

export const payments: Payment[] = [];

export const expenses: Expense[] = [];

export const team: TeamMember[] = [];

export const notifications: Notification[] = [];
