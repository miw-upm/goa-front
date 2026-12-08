import {formatDate} from '@angular/common';
import {CALL_DIRECTIONS, CALL_REASONS, PhoneCall} from './phone-call.model';

export function phoneCallDetail(call: PhoneCall): object {
    const followUp = call.task?.followUp;
    return {
        Contacto: call.contactName,
        Móvil: call.phoneNumber,
        Inicio: formatDate(call.occurredAt, 'dd/MM/yyyy HH:mm', 'en-US'),
        Fin: call.endedAt ? formatDate(call.endedAt, 'dd/MM/yyyy HH:mm', 'en-US') : 'Sin registrar',
        Dirección: CALL_DIRECTIONS[call.direction],
        Motivo: CALL_REASONS[call.reason],
        Resumen: call.summary,
        Resultado: call.outcome,
        ...(followUp && {
            Tipo: call.task.type,
            Tarea: followUp.task,
            'Estado del seguimiento': followUp.resolvedAt ? 'Resuelto' : 'Pendiente',
            'Fecha de cierre': followUp.resolvedAt && formatDate(followUp.resolvedAt, 'dd/MM/yyyy HH:mm', 'en-US'),
            Responsable: [followUp.assignee.firstName, followUp.assignee.familyName].filter(Boolean).join(' '),
            'Fecha de seguimiento': followUp.followUpDate && formatDate(followUp.followUpDate, 'dd/MM/yyyy', 'en-US'),
            'Fecha límite': followUp.dueDate && formatDate(followUp.dueDate, 'dd/MM/yyyy', 'en-US')
        }),
        'Atendida por': [call.handledBy.firstName, call.handledBy.familyName].filter(Boolean).join(' '),
        'Hoja de encargo': call.engagement?.id,
        Procedimientos: call.engagement?.procedureTitles.join(', ')
    };
}
