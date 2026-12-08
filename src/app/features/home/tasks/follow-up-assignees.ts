import {inject} from '@angular/core';
import {defer, map, shareReplay, startWith} from 'rxjs';
import {AuthService} from '@core/auth/auth.service';
import {PhoneCallService} from '../phone-calls/phone-call.service';

export function followUpAssignees() {
    const auth = inject(AuthService);
    const service = inject(PhoneCallService);
    const current = {mobile: auth.mobile, firstName: auth.name, familyName: ''};
    const employees = defer(() => service.employees()).pipe(
        map(list => list.some(employee => employee.mobile === current.mobile) ? list : [current, ...list]),
        startWith([current]),
        shareReplay(1)
    );
    return {current, employees};
}
