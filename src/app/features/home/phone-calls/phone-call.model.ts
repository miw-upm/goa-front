import type {Task, TaskCreation} from '../tasks/task.model';

export interface CallUser {
    id: string;
    firstName: string;
    familyName?: string;
    city?: string;
    province?: string;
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
    BETWEEN_LAWYERS: 'Entre Abogados',
    COURT_REPRESENTATIVE: 'Procurador',
    LEGAL_AID: 'Turno de oficio',
    PUBLIC_BODIES: 'Organismos Públicos',
    NOTARIES: 'Notarías',
    OTHER: 'Otro'
};

export const CALL_DIRECTIONS = {INCOMING: 'Entrante', OUTGOING: 'Saliente'};

export interface PhoneCallCreation {
    task?: Omit<TaskCreation, 'type' | 'customerId' | 'engagementId'>;
    phoneNumber: string;
    contactName?: string;
    engagementId?: string;
    occurredAt: string;
    endedAt?: string;
    direction: string;
    reason: string;
    summary: string;
    outcome?: string;
}

export interface PhoneCall {
    task?: Task;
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
