import {DOCUMENT} from '@angular/common';
import {Component, inject} from '@angular/core';
import {RouterOutlet} from '@angular/router';

import {ENDPOINTS} from '@core/api/endpoints';

@Component({
    standalone: true,
    selector: 'app-root',
    imports: [RouterOutlet],
    templateUrl: './app.component.html'
})
export class AppComponent {
    constructor() {
        const favicon = inject(DOCUMENT).querySelector<HTMLLinkElement>('link[rel="icon"]');
        favicon?.setAttribute('href', ENDPOINTS.companyProfile.logo);
    }
}
