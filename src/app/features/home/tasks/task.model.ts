import type {CallUser} from '../phone-calls/phone-call.model';

export type FollowUpStatus = 'ALL' | 'PENDING' | 'COMPLETED';

export const priorityLabels = {HIGH: '🔴 Alta', NORMAL: '🟠 Normal', LOW: '🟢 Baja'} as const;
export type Priority = keyof typeof priorityLabels;
export const priorities = Object.keys(priorityLabels) as Priority[];

export interface FollowUpCreation {
    priority?: Priority;
    task: string;
    assigneeMobile?: string;
    followUpDate: string;
    dueDate?: string;
}

export interface FollowUp {
    priority: Priority;
    daysUntilReview?: number;
    task: string;
    assignee: CallUser;
    followUpDate: string;
    dueDate?: string;
    resolvedAt?: string;
}

export interface TaskOrigin {
    type: 'PHONE_CALL' | 'WORK_TASK';
    id: string;
    title: string;
}

export interface TaskRow {
    origin: TaskOrigin;
    contactName: string;
    phoneNumber: string;
    followUp: FollowUp;
}
