import {formatDate} from '@angular/common';
import {DocumentRequest} from './document-request.model';

export function documentRequestDetail(request: DocumentRequest): object {
    const {customer, engagement, followUp} = request;
    return {
        Documento: request.documentName,
        'Solicitado a': request.requestedFrom,
        Cliente: [customer.firstName, customer.familyName].filter(Boolean).join(' '),
        Móvil: customer.mobile,
        'Hoja de encargo': engagement.id,
        Procedimientos: engagement.procedureTitles.join(', '),
        'Fecha de solicitud': formatDate(request.requestedAt, 'dd/MM/yyyy HH:mm', 'en-US'),
        Estado: request.receivedAt ? 'Recibido' : 'Pendiente',
        'Fecha de recepción': request.receivedAt && formatDate(request.receivedAt, 'dd/MM/yyyy HH:mm', 'en-US'),
        Tarea: followUp.task,
        Responsable: [followUp.assignee.firstName, followUp.assignee.familyName].filter(Boolean).join(' '),
        'Fecha de seguimiento': formatDate(followUp.followUpDate, 'dd/MM/yyyy', 'en-US'),
        'Fecha límite': followUp.dueDate && formatDate(followUp.dueDate, 'dd/MM/yyyy', 'en-US')
    };
}
