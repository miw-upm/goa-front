import {User} from '@features/shared/models/user.model';

export interface CustomerDocument {
    id: string;
    customer: User;
    engagement?: {
        id: string;
        owner?: User;
        procedureTitles: string[];
    };
    title: string;
    summary: string;
    folder?: string | null;
    fileReference: string;
    createdAt: string;
    createdBy: User;
}
