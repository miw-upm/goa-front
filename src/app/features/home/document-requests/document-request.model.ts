import {CallEngagement, CallUser} from '../phone-calls/phone-call.model';
import {FollowUp, FollowUpCreation} from '../tasks/task.model';

export interface DocumentRequestCreation {
    customerId: string;
    engagementId: string;
    documentName: string;
    requestedFrom: string;
    followUp: FollowUpCreation;
}

export interface DocumentRequest {
    id: string;
    documentName: string;
    requestedFrom: string;
    requestedAt: string;
    receivedAt?: string;
    customer: CallUser;
    engagement: CallEngagement;
    followUp: FollowUp;
}
