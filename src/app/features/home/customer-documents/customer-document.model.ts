import {User} from '@features/shared/models/user.model';

export interface CustomerDocument {
    id: string;
    customer: User;
    title: string;
    summary: string;
    fileReference: string;
    createdAt: string;
    createdBy: User;
}
