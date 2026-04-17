import { Component, EventEmitter, inject, Input, OnInit, output, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { ConfirmationService, MessageService } from 'primeng/api';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import { Dialog } from 'primeng/dialog';
import { MessageModule } from 'primeng/message';
import { WebApiService } from '@/app-services/app-web-api-service';
import { TranslatePipe, TranslateModule } from '@ngx-translate/core';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DropdownModule } from 'primeng/dropdown';
import { AppLovService } from '@/app-services/app-lov.service';
import { PlanTypeService } from '@/app-services/plan-type.service';
@Component({
    selector: 'app-payment',
    imports: [CommonModule, DropdownModule, MessageModule, ConfirmDialogModule, FormsModule, Dialog, InputTextModule, TranslateModule, PasswordModule, ButtonModule],
    templateUrl: './payment.component.html',
    styleUrl: './payment.component.scss',
    providers: [TranslatePipe, ConfirmationService]
})
export class PaymentComponent implements OnInit {
    @Input() visible: boolean = false;
    @Input() planType: string = '';
    @Output() paymentSuccess = new EventEmitter<void>();
    @Output() closePayment = new EventEmitter<void>();
    @Output() visibleChange = new EventEmitter<boolean>();

    private translate = inject(TranslatePipe);
    private confirmService = inject(ConfirmationService);

    formSubmitted = false;
    payment: any = {};

    cardTypeLOV: any;
    amount: any;

    constructor(
        private webApiService: WebApiService,
        private messageService: MessageService,
        private lovService: AppLovService,
        private planService: PlanTypeService
    ) {}

    async ngOnInit(): Promise<void> {
        const lov = await this.lovService.getLovByGrpCode(['CARD_TYPE']);
        this.cardTypeLOV = (lov['CARD_TYPE'] || []).map((i: any) => ({
            value: i.value ?? i.key_value ?? i.key, // this is the actual value ("cr/dr")
            text: i.text ?? i.key_text ?? i.value
        }));

        this.planService.planType$.subscribe((plan) => {
            this.planType = plan;
            console.log('Dynamic PlanType in Signup:', this.planType);
            this.SetAmount();
        });

        this.clearForm();
    }
    onDialogHide() {
        this.visible = false;
        this.visibleChange.emit(false);
    }

    SetAmount() {
        console.log('Setting amount for plan:', this.planType);

        const amountType = this.planType.trim().toUpperCase();
        this.amount = amountType === 'BASIC' ? 2000 : 5000;
        this.payment.amount = this.amount;
    }

    clearForm() {
        this.payment = {
            cardtype: '',
            cardno: '',
            expire: '',
            cvv: '',
            holdername: '',
            amount: ''
        };
    }

    /**
     * Validation Logic Similar to Signup
     */
    isFieldInvalid(field: string): boolean {
        const value = this.payment[field];
        if (field === 'cardno') return !value || value.length > 19;
        if (field === 'expire') return !value || !/^\d{2}\/\d{2}$/.test(value);
        if (field === 'cvv') return !value || value.length !== 3;
        return !value;
    }

    async PaymentSubmit() {
        this.formSubmitted = true;

        const allFields = ['cardtype', 'cardno', 'expire', 'cvv', 'holdername'];
        const invalidFields = allFields.filter((f) => this.isFieldInvalid(f));

        if (invalidFields.length > 0) {
            let messageDetail = '';
            const firstField = invalidFields[0];
            const value = this.payment[firstField];

            if (invalidFields.length === allFields.length) {
                // All fields empty
                messageDetail = this.translate.transform('SIGNUP.ALL_FLD_ERR_MSG');
            } else {
                // Field-specific validation
                switch (firstField) {
                    case 'cardno':
                        if (!value) {
                            messageDetail = this.translate.transform('PAYMENT.CARD_NO_REQUIRED');
                        } else {
                            messageDetail = this.translate.transform('PAYMENT.VALIDATION.CARD_NO_INVALID');
                        }
                        break;
                    case 'expire':
                        if (!value) {
                            messageDetail = this.translate.transform('PAYMENT.EXPIRE_REQUIRED');
                        } else {
                            messageDetail = this.translate.transform('PAYMENT.VALIDATION.EXPIRE_FORMAT');
                        }
                        break;
                    case 'cvv':
                        if (!value) {
                            messageDetail = this.translate.transform('PAYMENT.CVV_REQUIRED');
                        } else {
                            messageDetail = this.translate.transform('PAYMENT.VALIDATION.CVV_INVALID');
                        }
                        break;
                    default:
                        messageDetail = `${this.getFieldLabel(firstField)} ${this.translate.transform('SIGNUP.CHECK_FILED')}`;
                }
            }

            this.showError(messageDetail);
            return;
        }

        // All validations passed
        const payload = {
            cardType: this.payment.cardtype,
            cardNumber: this.payment.cardno,
            expire: this.payment.expire,
            cvv: this.payment.cvv,
            holderName: this.payment.holdername,
            amount: String(this.amount),
            planType: this.planType
        };

        const res = await this.webApiService.post('Login/payment', payload);

        if (res.status === 'FAILED') {
            this.showError(res.message);
        } else {
            this.clearForm();
            this.messageService.add({ severity: 'success', summary: res.message });
            this.paymentSuccess.emit();
            this.formSubmitted = false;
        }
    }

    getFieldLabel(field: string): string {
        switch (field) {
            case 'cardtype':
                return this.translate.transform('PAYMENT.CARD_TYPE');
            case 'cardno':
                return this.translate.transform('PAYMENT.CARD_NO');
            case 'expire':
                return this.translate.transform('PAYMENT.EXPIRE');
            case 'cvv':
                return this.translate.transform('PAYMENT.CVV');
            case 'holdername':
                return this.translate.transform('PAYMENT.HOLDER_NAME');
            default:
                return field;
        }
    }

    private showError(detail: string) {
        this.messageService.add({ severity: 'error', summary: this.translate.transform('SIGNUP.CHECK_FILED'), detail });
    }

    closePaymentPopup(confirm: boolean = true) {
        if (confirm) {
            this.confirmService.confirm({
                message: this.translate.transform('APP_DELETE_CANCEL'),
                key: 'DeleteLOV',
                accept: () => this.closePayment.emit()
            });
        } else {
            this.closePayment.emit();
        }
    }

    // Helpers
    NumberOnly(event: Event, field: keyof typeof this.payment): void {
        const input = event.target as HTMLInputElement;
        input.value = input.value.replace(/\D/g, '');
        this.payment[field] = input.value;
    }

    TextOnly(event: Event): void {
        const input = event.target as HTMLInputElement;
        input.value = input.value.replace(/[^a-zA-Z\s]/g, '');
    }
    CardNoFormat(event: Event): void {
        const input = event.target as HTMLInputElement;
        var value = input.value.replace(/\D/g, '');

        if (value.length > 16) {
            value = value.slice(0, 16);
        }
        const formattedValue = value.replace(/(\d{4})(?=\d)/g, '$1-');
        input.value = formattedValue;
        this.payment.cardno = formattedValue;
    }

    Expiry(event: Event): void {
        const input = event.target as HTMLInputElement;
        let value = input.value.replace(/\D/g, '');
        if (value.length >= 3) value = value.slice(0, 2) + '/' + value.slice(2, 4);
        input.value = value;
        this.payment.expire = value;
    }
}
