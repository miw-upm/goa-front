export interface CallUser {
    id: string;
    firstName: string;
    familyName?: string;
    city?: string;
    mobile: string;
}

export interface CallEngagement {
    id: string;
    procedureTitles: string[];
}

export const CALL_REASONS = {
    POTENTIAL_ENGAGEMENT: 'Posible contratación',
    FREE_CONSULTATION: 'Solicitud de consulta gratuita',
    PAID_CONSULTATION: 'Consulta de pago',
    EXISTING_ENGAGEMENT: 'Encargo en curso',
    OTHER: 'Otro'
};

export const CALL_DIRECTIONS = {INCOMING: 'Entrante', OUTGOING: 'Saliente'};

export interface PhoneCallCreation {
    followUp?: {task: string; assigneeMobile?: string; followUpDate: string; dueDate?: string};
    phoneNumber: string;
    contactName?: string;
    customerId?: string;
    engagementId?: string;
    occurredAt: string;
    direction: string;
    reason: string;
    summary: string;
    outcome?: string;
}

export interface PhoneCall {
    followUp?: {task: string; assignee: CallUser; followUpDate?: string; dueDate?: string; resolvedAt?: string};
    id: string;
    occurredAt: string;
    endedAt?: string;
    durationMinutes?: number | null;
    direction: keyof typeof CALL_DIRECTIONS;
    reason: keyof typeof CALL_REASONS;
    phoneNumber: string;
    contactName: string;
    summary: string;
    outcome?: string;
    handledBy: CallUser;
    customer?: CallUser;
    engagement?: CallEngagement;
}

export type FollowUpStatus = 'ALL' | 'PENDING' | 'COMPLETED';
