import {formatDate} from '@angular/common';
import {priorityLabels} from '../tasks/task.model';
import {CALL_DIRECTIONS, CALL_REASONS, PhoneCall} from './phone-call.model';

export function phoneCallDetail(call: PhoneCall): object {
    const task = call.task;
    return {
        Contacto: call.contactName,
        Móvil: call.phoneNumber,
        Inicio: formatDate(call.occurredAt, 'dd/MM/yyyy HH:mm', 'en-US'),
        Fin: call.endedAt ? formatDate(call.endedAt, 'dd/MM/yyyy HH:mm', 'en-US') : 'Sin registrar',
        'Duración (min)': call.durationMinutes,
        Dirección: CALL_DIRECTIONS[call.direction],
        Motivo: CALL_REASONS[call.reason],
        Resumen: call.summary,
        Resultado: call.outcome,
        'Atendida por': [call.handledBy.firstName, call.handledBy.familyName].filter(Boolean).join(' '),
        'Hoja de encargo': call.engagement?.id,
        Procedimientos: call.engagement?.procedureTitles?.join(', '),
        ...(task && {
            Tipo: task.type,
            Carpeta: task.folder,
            Tarea: task.description,
            Prioridad: priorityLabels[task.priority],
            'Fecha de creación': formatDate(task.createdAt, 'dd/MM/yyyy HH:mm', 'en-US'),
            'Estado del seguimiento': task.resolvedAt ? 'Resuelto' : 'Pendiente',
            'Fecha de cierre': task.resolvedAt && formatDate(task.resolvedAt, 'dd/MM/yyyy HH:mm', 'en-US'),
            Responsable: [task.assignee.firstName, task.assignee.familyName].filter(Boolean).join(' '),
            'Fecha de seguimiento': task.reviewDate && formatDate(task.reviewDate, 'dd/MM/yyyy', 'en-US'),
            'Fecha límite': task.dueDate && formatDate(task.dueDate, 'dd/MM/yyyy', 'en-US')
        })
    };
}
