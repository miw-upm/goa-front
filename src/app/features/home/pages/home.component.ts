import {Component, inject, ViewEncapsulation} from '@angular/core';
import {AsyncPipe, NgOptimizedImage} from '@angular/common';
import {HttpClient} from '@angular/common/http';
import {RouterLink, RouterOutlet} from '@angular/router';
import {MatDialog} from '@angular/material/dialog';
import {MatSnackBar} from '@angular/material/snack-bar';
import {MatToolbar} from '@angular/material/toolbar';
import {MatIcon} from '@angular/material/icon';
import {MatButton} from '@angular/material/button';
import {MatMenu, MatMenuItem, MatMenuTrigger} from '@angular/material/menu';
import {MatTooltip} from '@angular/material/tooltip';
import {catchError, filter, finalize, map, Observable, of, switchMap} from 'rxjs';

import {ENDPOINTS} from "@core/api/endpoints";
import {AuthService} from "@core/auth/auth.service";
import {Role} from '@core/auth/models/role.model';
import {HttpRequestBuilder} from '@core/http/http-request-builder';
import {FooterComponent} from '@core/layout/footer/footer.component';
import {SharedUserService} from '@features/shared/services/shared-user.service';
import {TypeToConfirmDialogComponent} from '@shared/ui/dialogs/type-to-confirm-dialog.component';
import {AccessLinkService} from '../users/access-links/access-link.service';
import {UserCreationUpdatingDialogComponent} from "../users/users/dialogs/user-creation-updating-dialog.component";
import {ChatbotComponent} from "../chatbot/pages/chatbot.component";
import {PhoneCallCreationDialogComponent} from '../phone-calls/dialogs/phone-call-creation-dialog.component';
import {
    InvoiceIssuedBookDialogComponent,
    InvoiceIssuedBookDialogData,
    InvoiceIssuedBookDialogResult
} from '../tax-agency/dialogs/invoice-issued-book-dialog.component';
import {Model130DialogComponent} from '../tax-agency/dialogs/model-130-dialog.component';
import {Model303DialogComponent} from '../tax-agency/dialogs/model-303-dialog.component';
import {TaxAgencyService} from '../tax-agency/tax-agency.service';
import {Model100, Model130} from '../tax-agency/models/model-130.model';
import {Model303} from '../tax-agency/models/model-303.model';

@Component({
    standalone: true,
    providers: [],
    imports: [
        AsyncPipe,
        RouterLink,
        RouterOutlet,
        NgOptimizedImage,
        FooterComponent,
        MatToolbar,
        MatIcon,
        MatButton,
        MatMenu,
        MatMenuItem,
        MatMenuTrigger,
        MatTooltip
    ],
    selector: 'app-home',
    templateUrl: './home.component.html',
    styleUrls: ['./home.component.scss'],
    encapsulation: ViewEncapsulation.None,
})
export class HomeComponent {
    private readonly accessLinkService = inject(AccessLinkService);
    private readonly snackBar = inject(MatSnackBar);
    cleaningLinks = false;
    readonly companyLogoUrl = ENDPOINTS.companyProfile.logo;
    readonly companyName$ = new HttpRequestBuilder(inject(HttpClient))
        .get<{ tradeName: string }>(ENDPOINTS.companyProfile.root)
        .pipe(map(company => company.tradeName), catchError(() => of(null)));
    title = 'GOA';

    constructor(private readonly dialog: MatDialog, private readonly userService: SharedUserService,
                private readonly authService: AuthService, private readonly taxAgencyService: TaxAgencyService) {
    }

    login(): void {
        this.authService.login();
    }

    update() {
        this.userService.read(this.authService.mobile)
            .subscribe(fullUser => this.dialog.open(UserCreationUpdatingDialogComponent, {data: fullUser}));

    }

    logout(): void {
        this.authService.logout();
    }

    isAdmin(): boolean {
        return this.authService.isAdmin();
    }

    deleteExpiredLinks(): void {
        if (!this.isAdmin() || this.cleaningLinks) {
            return;
        }
        this.cleaningLinks = true;
        this.dialog.open(TypeToConfirmDialogComponent, {
            data: {
                title: 'Limpieza de enlaces caducados',
                message: 'Se eliminarán definitivamente los enlaces caducados de todos los clientes, ' +
                    'tanto usados como sin usar. Se conservarán los enlaces vigentes y los consentimientos.',
                expectedText: 'ELIMINAR'
            }
        }).afterClosed().pipe(
            filter(confirmed => confirmed === true && this.isAdmin()),
            switchMap(() => this.accessLinkService.deleteExpired()),
            finalize(() => this.cleaningLinks = false)
        ).subscribe(count => {
            this.snackBar.open(`Enlaces caducados eliminados: ${count}`, 'Cerrar', {duration: 5000});
        });
    }

    takeCall(): void {
        PhoneCallCreationDialogComponent.open(this.dialog, 'live');
    }

    openChatbot(): void {
        this.dialog.open(ChatbotComponent, {
            disableClose: true,
            width: '1200px',
            maxWidth: '96vw',
            height: '85vh'
        });
    }

    downloadInvoiceIssuedBook(): void {
        this.downloadTaxAgencyBook(
            'Libro de facturas expedidas',
            result => this.taxAgencyService.invoiceIssuedBook(result.year, result.quarter)
        );
    }

    downloadReceivedBook(): void {
        this.downloadTaxAgencyBook(
            'Libro de facturas recibidas',
            result => this.taxAgencyService.receivedBook(result.year, result.quarter, result.from!, result.to!),
            {showRange: true}
        );
    }

    downloadReceivedBookZeroVat(): void {
        this.downloadTaxAgencyBook(
            'Libro de facturas recibidas IVA 0',
            result => this.taxAgencyService.receivedBookZeroVat(result.year, result.quarter, result.from!, result.to!),
            {showRange: true}
        );
    }

    openModel303(): void {
        this.requestTaxAgencyPeriod('Modelo 303', 'Enviar', 'send', {showRange: true})
            .pipe(switchMap(result => this.taxAgencyService.model303(result.year, result.quarter, result.from!, result.to!)))
            .subscribe(model303 => this.showModel303(model303));
    }

    openModel100(): void {
        this.requestTaxAgencyPeriod('Modelo 100 · Resumen anual', 'Consultar', 'summarize', {annual: true})
            .pipe(switchMap(result => this.taxAgencyService.model100(result.year)))
            .subscribe(summary => this.showIncomeSummary(summary));
    }

    openModel130(): void {
        this.requestTaxAgencyPeriod('Modelo 130', 'Enviar', 'send', {showTo: true})
            .pipe(switchMap(result => this.taxAgencyService.model130(result.year, result.quarter, result.to!)))
            .subscribe(model130 => this.showIncomeSummary(model130));
    }

    isAuthenticated(): boolean {
        return this.authService.isAuthenticated();
    }

    isAuthorized(): boolean {
        return this.authService.untilOperator();
    }

    canRegisterCalls(): boolean {
        return this.authService.hasRoles([Role.ADMIN, Role.MANAGER, Role.LAWYER, Role.OPERATOR]);
    }

    canViewTeamTasks(): boolean {
        return this.authService.untilManager();
    }

    name() {
        return this.authService.name;
    }

    initials(): string {
        const n = this.authService.name || '';
        const raw = n.substring(0, 3);
        return raw.charAt(0).toUpperCase() + raw.substring(1).toLowerCase();
    }

    private downloadTaxAgencyBook(
        title: string,
        download: (result: InvoiceIssuedBookDialogResult) => Observable<void>,
        options?: Pick<InvoiceIssuedBookDialogData, 'showRange' | 'showTo'>
    ): void {
        this.requestTaxAgencyPeriod(title, undefined, undefined, options)
            .pipe(switchMap(result => download(result)))
            .subscribe();
    }

    private requestTaxAgencyPeriod(
        title: string,
        submitLabel = 'Descargar CSV',
        submitIcon = 'download',
        options?: Pick<InvoiceIssuedBookDialogData, 'showRange' | 'showTo' | 'annual'>
    ): Observable<InvoiceIssuedBookDialogResult> {
        return this.dialog.open<InvoiceIssuedBookDialogComponent, InvoiceIssuedBookDialogData, InvoiceIssuedBookDialogResult>(
            InvoiceIssuedBookDialogComponent,
            {width: '420px', data: {title, submitLabel, submitIcon, ...options}}
        )
            .afterClosed()
            .pipe(
                filter((result): result is InvoiceIssuedBookDialogResult => !!result)
            );
    }

    private showModel303(model303: Model303): void {
        this.dialog.open(Model303DialogComponent, {
            width: '680px',
            data: model303
        });
    }

    private showIncomeSummary(summary: Model100 | Model130): void {
        this.dialog.open(Model130DialogComponent, {
            width: '560px',
            data: summary
        });
    }

}
