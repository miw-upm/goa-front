import {Component, EventEmitter, Input, Output} from '@angular/core';
import {map, Observable, of, shareReplay} from 'rxjs';

import {SearchComponent} from '@shared/ui/inputs/filters/search.component';
import {SharedUserService} from "../services/shared-user.service";
import {User} from "../models/user.model";

@Component({
    standalone: true,
    imports: [SearchComponent],
    selector: 'app-search-by-staff',
    templateUrl: './search-by-staff.component.html'
})
export class SearchByStaffComponent {
    private readonly employees: Observable<User[]>;
    users: Observable<User[]> = of([]);

    @Input() user: User;
    @Input() title: string = 'Search by Staff';
    @Output() userChange = new EventEmitter<User>();

    constructor(sharedUserService: SharedUserService) {
        this.employees = sharedUserService.findEmployees().pipe(shareReplay(1));
    }

    public onSelect(user: User): void {
        this.userChange.emit(user);
    }

    searchByUser(filter: string): void {
        const text = filter.trim().toLowerCase();
        this.users = this.employees.pipe(map(employees => employees.filter(employee =>
            [employee.firstName, employee.familyName, employee.mobile].join(' ').toLowerCase().includes(text)
        )));
    }
}
