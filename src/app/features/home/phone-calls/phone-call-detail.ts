import {formatDate} from '@angular/common';
import {CALL_DIRECTIONS, CALL_REASONS, PhoneCall} from './phone-call.model';

export function phoneCallDetail(call: PhoneCall): object {
    return {
        Contacto: call.contactName,
        Móvil: call.phoneNumber,
        Inicio: formatDate(call.occurredAt, 'dd/MM/yyyy HH:mm', 'en-US'),
        Fin: call.endedAt ? formatDate(call.endedAt, 'dd/MM/yyyy HH:mm', 'en-US') : 'Sin registrar',
        Dirección: CALL_DIRECTIONS[call.direction],
        Motivo: CALL_REASONS[call.reason],
        Resumen: call.summary,
        Resultado: call.outcome,
        ...(call.followUp && {
            Tarea: call.followUp.task,
            'Estado del seguimiento': call.followUp.resolvedAt ? 'Resuelto' : 'Pendiente',
            'Fecha de cierre': call.followUp.resolvedAt && formatDate(call.followUp.resolvedAt, 'dd/MM/yyyy HH:mm', 'en-US'),
            Responsable: [call.followUp.assignee.firstName, call.followUp.assignee.familyName].filter(Boolean).join(' '),
            'Fecha de seguimiento': call.followUp.followUpDate && formatDate(call.followUp.followUpDate, 'dd/MM/yyyy', 'en-US'),
            'Fecha límite': call.followUp.dueDate && formatDate(call.followUp.dueDate, 'dd/MM/yyyy', 'en-US')
        }),
        'Atendida por': [call.handledBy.firstName, call.handledBy.familyName].filter(Boolean).join(' '),
        'Hoja de encargo': call.engagement?.id,
        Procedimientos: call.engagement?.procedureTitles.join(', ')
    };
}
