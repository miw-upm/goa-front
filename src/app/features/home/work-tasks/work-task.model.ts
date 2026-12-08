import {CallEngagement, CallUser} from '../phone-calls/phone-call.model';
import {FollowUp, FollowUpCreation, TaskOrigin} from '../tasks/task.model';

export interface WorkTaskCreation {
    customerId?: string;
    engagementId?: string;
    type: string;
    followUp: FollowUpCreation;
}

export interface WorkTaskEntry extends WorkTask {
    originType: TaskOrigin['type'];
}

export interface WorkTask {
    id: string;
    type: string;
    createdAt: string;
    documentName?: string;
    requestedFrom?: string;
    customer?: CallUser;
    engagement?: CallEngagement;
    followUp: FollowUp;
}
