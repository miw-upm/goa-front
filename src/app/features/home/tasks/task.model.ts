import type {CallEngagement, CallUser} from '../phone-calls/phone-call.model';

export type TaskStatus = 'ALL' | 'PENDING' | 'COMPLETED';

export const priorityLabels = {HIGH: '🔴 Alta', NORMAL: '🟡 Normal', LOW: '🟢 Baja'} as const;
export type Priority = keyof typeof priorityLabels;
export const priorities = Object.keys(priorityLabels) as Priority[];

export interface TaskCreation {
    type: string;
    customerId?: string;
    engagementId?: string;
    folder?: string | null;
    priority?: Priority;
    description: string;
    assigneeMobile?: string;
    reviewDate: string;
    dueDate?: string;
}

export interface Task {
    id: string;
    type: string;
    createdAt: string;
    customer?: CallUser;
    engagement?: CallEngagement;
    folder?: string | null;
    priority: Priority;
    daysUntilReview?: number;
    description: string;
    assignee: CallUser;
    reviewDate: string;
    dueDate?: string;
    resolvedAt?: string;
}
