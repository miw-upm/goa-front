import type {CallUser} from '../phone-calls/phone-call.model';

export type FollowUpStatus = 'ALL' | 'PENDING' | 'COMPLETED';

export interface FollowUpCreation {
    task: string;
    assigneeMobile?: string;
    followUpDate: string;
    dueDate?: string;
}

export interface FollowUp {
    task: string;
    assignee: CallUser;
    followUpDate: string;
    dueDate?: string;
    resolvedAt?: string;
}

export interface TaskOrigin {
    type: 'PHONE_CALL' | 'DOCUMENT_REQUEST';
    id: string;
    title: string;
}

export interface TaskRow {
    origin: TaskOrigin;
    contactName: string;
    phoneNumber: string;
    followUp: FollowUp;
}
