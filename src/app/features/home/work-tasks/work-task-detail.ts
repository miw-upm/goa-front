import {formatDate} from '@angular/common';
import {priorityLabels} from '../tasks/task.model';
import {WorkTask} from './work-task.model';

export function workTaskDetail(request: WorkTask): object {
    const {customer, engagement, followUp} = request;
    return {
        Tipo: request.type,
        Prioridad: priorityLabels[followUp.priority],
        Documento: request.documentName,
        'Solicitado a': request.requestedFrom,
        Cliente: [customer?.firstName, customer?.familyName].filter(Boolean).join(' '),
        Móvil: customer?.mobile,
        'Hoja de encargo': engagement?.id,
        Procedimientos: engagement?.procedureTitles?.join(', '),
        'Fecha de creación': formatDate(request.createdAt, 'dd/MM/yyyy HH:mm', 'en-US'),
        Estado: followUp.resolvedAt ? 'Completada' : 'Pendiente',
        'Fecha de cierre': followUp.resolvedAt && formatDate(followUp.resolvedAt, 'dd/MM/yyyy HH:mm', 'en-US'),
        Tarea: followUp.task,
        Responsable: [followUp.assignee.firstName, followUp.assignee.familyName].filter(Boolean).join(' '),
        'Fecha de revisión': formatDate(followUp.followUpDate, 'dd/MM/yyyy', 'en-US'),
        'Fecha límite': followUp.dueDate && formatDate(followUp.dueDate, 'dd/MM/yyyy', 'en-US')
    };
}
