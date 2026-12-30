import {formatDate} from '@angular/common';
import {priorityLabels, Task} from './task.model';

export function taskDetail(request: Task): object {
    const {customer, engagement} = request;
    return {
        Tipo: request.type,
        Carpeta: request.folder,
        Prioridad: priorityLabels[request.priority],
        Cliente: [customer?.firstName, customer?.familyName].filter(Boolean).join(' '),
        Móvil: customer?.mobile,
        'Hoja de encargo': engagement?.id,
        Procedimientos: engagement?.procedureTitles?.join(', '),
        'Fecha de creación': formatDate(request.createdAt, 'dd/MM/yyyy HH:mm', 'en-US'),
        Estado: request.resolvedAt ? 'Completada' : 'Pendiente',
        'Fecha de cierre': request.resolvedAt && formatDate(request.resolvedAt, 'dd/MM/yyyy HH:mm', 'en-US'),
        Tarea: request.description,
        Responsable: [request.assignee.firstName, request.assignee.familyName].filter(Boolean).join(' '),
        'Fecha de revisión': formatDate(request.reviewDate, 'dd/MM/yyyy', 'en-US'),
        'Fecha límite': request.dueDate && formatDate(request.dueDate, 'dd/MM/yyyy', 'en-US')
    };
}
