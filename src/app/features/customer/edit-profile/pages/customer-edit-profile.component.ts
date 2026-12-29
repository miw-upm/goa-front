import {Component, ViewEncapsulation} from '@angular/core';
import {NgOptimizedImage} from '@angular/common';
import {FormsModule, NgModel} from '@angular/forms';
import {MatCard, MatCardContent, MatCardTitle} from '@angular/material/card';
import {MatDialog, MatDialogActions, MatDialogContent} from '@angular/material/dialog';
import {ActivatedRoute} from '@angular/router';
import {MatCheckbox} from '@angular/material/checkbox';
import {Observable} from 'rxjs';

import {ENDPOINTS} from "@core/api/endpoints";
import {BackendError} from "@core/http/backend-error";
import {FormSubmitComponent} from "@shared/ui/inputs/forms/form-submit.component";
import {InfoDialogComponent} from "@shared/ui/dialogs/info-dialog.component";
import {FormNifComponent} from "@shared/ui/inputs/forms/form-nif.component";
import {FormFieldComponent} from "@shared/ui/inputs/forms/form-field.component";
import {FormSelectComponent} from "@shared/ui/inputs/forms/form-select.component";
import {User} from "@features/shared/models/user.model";
import {SharedUserService} from "@features/shared/services/shared-user.service";
import {CustomerService, LegalPolicy} from "../customer.service";
import {DataProcessingConsentCreation} from "../processing-consent-creation.model";

@Component({
    standalone: true,
    selector: 'app-customer',
    providers: [CustomerService],
    templateUrl: './customer-edit-profile.component.html',
    styleUrls: ['./customer-edit-profile.component.scss'],
    encapsulation: ViewEncapsulation.None,
    imports: [
        FormsModule,
        NgOptimizedImage,
        MatCard,
        MatCardTitle,
        MatCardContent,
        MatDialogContent,
        MatDialogActions,
        MatCheckbox,
        FormFieldComponent,
        FormSelectComponent,
        FormSubmitComponent,
        FormNifComponent
    ]
})
export class CustomerEditProfileComponent {
    readonly companyLogoUrl = ENDPOINTS.companyProfile.logo;
    legalPolicy: LegalPolicy | null = null;
    legalPolicyLoadFailed = false;
    user: User;
    dataProcessingConsentCreation: DataProcessingConsentCreation;
    private savedUser?: User;
    private savedConsent?: DataProcessingConsentCreation;
    scope: string;
    urlId: string;
    token: string;
    provinces: Observable<string[]>;

    constructor(private readonly customerService: CustomerService, private readonly sharedUserService: SharedUserService,
                private readonly route: ActivatedRoute, private readonly dialog: MatDialog) {
        this.scope = this.route.snapshot.url[1]?.path;
        this.urlId = this.route.snapshot.paramMap.get('urlId');
        this.token = this.route.snapshot.paramMap.get("token");
        this.dataProcessingConsentCreation = {dataProcessingAccepted: false, promotionsAccepted: false}
        this.customerService.readWithToken(this.scope, this.urlId, this.token)
            .subscribe(user => this.user = user);
        this.provinces = this.sharedUserService.findProvinces();
        this.customerService.readLegalPolicy().subscribe({
            next: policy => this.legalPolicy = policy,
            error: () => this.legalPolicyLoadFailed = true
        });
    }

    get hasChanges(): boolean {
        if (!this.savedUser) return true;
        const fields: (keyof User)[] = ['mobile', 'firstName', 'familyName', 'address', 'city', 'province',
            'postalCode', 'identity', 'email'];
        return fields.some(field => String(this.user[field] ?? '') !== String(this.savedUser[field] ?? ''))
            || this.dataProcessingConsentCreation.dataProcessingAccepted !== this.savedConsent.dataProcessingAccepted
            || this.dataProcessingConsentCreation.promotionsAccepted !== this.savedConsent.promotionsAccepted;
    }

    update(submitBtn: FormSubmitComponent): void {
        const consent = {...this.dataProcessingConsentCreation};
        this.customerService
            .updateWithToken(this.scope, this.urlId, this.token, this.user, consent)
            .subscribe({
                next: user => {
                    this.user = user;
                    this.savedUser = {...user};
                    this.savedConsent = consent;
                    submitBtn.reset();
                    this.dialog.open(InfoDialogComponent, {
                        disableClose: true,
                        data: {
                            title: 'Datos guardados correctamente',
                            message: 'Puede cerrar esta página. Si necesita corregir algún dato, pulse Aceptar y modifíquelo.'
                        }
                    });
                },
                error: (error: BackendError) => {
                    if (error.error === 'BadGatewayException') {
                        submitBtn.markWarning(
                            'Sus datos se han guardado, pero ' + error.message,
                        );
                    } else {
                        submitBtn.markError(error.message);
                    }
                }
            });
    }

    formInvalid(...controls: NgModel[]): boolean {
        return controls.some(ctrl => ctrl.invalid);
    }
}
