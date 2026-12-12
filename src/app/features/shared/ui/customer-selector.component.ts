import {Component, EventEmitter, Input, Output} from '@angular/core';
import {FormCustomerComponent} from '@shared/ui/inputs/forms/form-customer.component';
import {User} from '../models/user.model';
import {SearchByCustomerComponent} from './search-by-customer.component';

@Component({
    standalone: true,
    selector: 'app-customer-selector',
    imports: [SearchByCustomerComponent, FormCustomerComponent],
    templateUrl: './customer-selector.component.html'
})
export class CustomerSelectorComponent {
    @Input() title = 'Cliente';
    @Input() filter = false;
    @Input() confirmRemoval = true;
    @Input() customer?: User;
    @Output() customerChange = new EventEmitter<User | undefined>();
}
