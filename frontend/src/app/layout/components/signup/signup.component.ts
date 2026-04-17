import { Component, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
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
import { ActivatedRoute } from '@angular/router';
import { PlanTypeService } from '@/app-services/plan-type.service';
import { AppLovService } from '@/app-services/app-lov.service';
import { DropdownModule } from 'primeng/dropdown';

@Component({
    selector: 'app-signup',
    standalone: true,
    imports: [CommonModule, DropdownModule, FormsModule, Dialog, MessageModule, ConfirmDialogModule, InputTextModule, TranslateModule, PasswordModule, ButtonModule],
    templateUrl: './signup.component.html',
    styleUrls: ['./signup.component.scss'],
    providers: [TranslatePipe, ConfirmationService]
})
export class SignupComponent implements OnInit {
    @Output() signupSuccess = new EventEmitter<void>();
    @Output() closeSignup = new EventEmitter<void>();
    @Output() paymentSuccess = new EventEmitter<void>();
    @Input() planType: string = '';
    @Input() visible: boolean = false;

    user: any = {};
    formSubmitted: boolean = false;
    countryCodeLOV: any;
    private translate = inject(TranslatePipe);
    private confrimservice = inject(ConfirmationService);
    private webapiService = inject(WebApiService);
    private messageService = inject(MessageService);
    private planservice = inject(PlanTypeService);
    private lovService = inject(AppLovService);
    private route = inject(Router);
    authService: any;

    async ngOnInit(): Promise<void> {
        const lov = await this.lovService.getLovByGrpCode(['COUNTRY_CODE']);
        this.countryCodeLOV = (lov['COUNTRY_CODE'] || []).map((i: any) => ({
            key: i.key_value ?? i.key ?? i.value,
            text: i.key_text ?? i.text ?? i.value
        }));

        this.planservice.planType$.subscribe((plan) => {
            this.planType = plan;
            console.log('Dynamic PlanType in Signup:', this.planType);
        });
        this.clearForm();
    }

    clearForm() {
        this.user = { firstName: '', lastName: '', username: '', email: '', mobile: '', countryCode: '' };
        this.formSubmitted = false;
    }
    //     getMaxLength(): number {
    //   if (this.user.countryCode === 'IND +91') {
    //     return 10;
    //   } else if (this.user.countryCode === 'US +1') {
    //     return 10;
    //   } else if (this.user.countryCode === 'UK +44') {
    //     return 11;
    //   }
    //   return 10;
    // }

    // getMobilePattern(): string {
    //   if (this.user.countryCode === 'IND +91') {
    //     return '^\\d{10}$';
    //   } else if (this.user.countryCode === 'US +1') {
    //     return '^\\d{10}$';
    //   } else if (this.user.countryCode === 'UK +44') {
    //     return '^\\d{10,11}$';
    //   }
    //   return '^\\d{6,15}$';
    // }
    isFieldInvalid(field: string): boolean {
        if (!this.formSubmitted) return false;
        const value = this.user[field];
        if (field === 'email') return !value || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
        // if (field === 'mobile') {
        //     const pattern = new RegExp(this.getMobilePattern());
        //     return !value || !pattern.test(value);
        // }

        return !value;
    }

    register() {
        this.formSubmitted = true;

        const allFields = ['firstName', 'lastName', 'username', 'email', 'mobile'];
        const invalidFields = allFields.filter((f) => this.isFieldInvalid(f));
        if (invalidFields.length > 0) {
            let messageDetail = '';
            const firstField = invalidFields[0];
            const value = this.user[firstField];

            if (invalidFields.length === allFields.length) {
                // All fields empty
                messageDetail = this.translate.transform('SIGNUP.ALL_FLD_ERR_MSG');
            } else {
                // specific validation messages
                if (firstField === 'email') {
                    if (!value) {
                        messageDetail = this.translate.transform('SIGNUP.VALIDATION.EMAIL_REQUIRED');
                    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
                        messageDetail = this.translate.transform('SIGNUP.INVALID_EMAIL'); // "Invalid Email Format"
                    }
                }
                // else if (firstField === 'mobile') {
                //     if (!value) {
                //         messageDetail = this.translate.transform('SIGNUP.VALIDATION.MOBILE_REQUIRED');
                //     } else  {
                //         messageDetail = this.translate.transform('SIGNUP.INVALID_MOBILE'); // "Invalid Mobile Number"
                //     }
                // }
                else {
                    // For name and username
                    messageDetail = `${this.getFieldLabel(firstField)} ${this.translate.transform('SIGNUP.CHECK_FILED')}`;
                }
            }

            this.messageService.add({
                severity: 'error',
                summary: this.translate.transform('SIGNUP.CHECK_FILED'),
                detail: messageDetail
            });

            return;
        }

        const payload = {
            userName: this.user.username,
            email: this.user.email,
            mobile: this.user.mobile,
            active: 'Y',
            planType: this.planType,
            firstName: this.user.firstName,
            lastName: this.user.lastName,
            countryCode: this.user.countryCode
        };

        this.webapiService.post('Login/customersignup', payload).then((res) => {
            if (res.status === 'SUCCESS') {
                this.clearForm();
                this.messageService.add({ severity: 'success', summary: this.translate.transform('SIGNUP.SIGNUP_DONE'), detail: res.message });
                this.signupSuccess.emit();
            } else {
                this.messageService.add({ severity: 'error', summary: this.translate.transform('SIGNUP.SIGNUP_FAILED'), detail: res.message });
            }
        });
    }
    closeLoginWindow() {
        this.authService.signOut(false);
    }
    getFieldLabel(field: string): string {
        switch (field) {
            case 'firstName':
                return this.translate.transform('SIGNUP.FIRST_NAME');
            case 'lastName':
                return this.translate.transform('SIGNUP.LAST_NAME');
            case 'username':
                return this.translate.transform('SIGNUP.USERNAME');
            case 'email':
                return this.translate.transform('SIGNUP.EMAIL');
            case 'mobile':
                return this.translate.transform('SIGNUP.MOBILE');
            default:
                return field;
        }
    }
    allowOnlyText1(e: KeyboardEvent) {
        if (!/^[a-zA-Z\s]$/.test(e.key) && !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Home', 'End'].includes(e.key)) e.preventDefault();
    }

    allowOnlyNumber(event: KeyboardEvent): void {
        const input = event.target as HTMLInputElement;
        //const currentValue = input.value;

        // Block non-numeric keys except backspace, delete, arrows
        if (!/[0-9]/.test(event.key) && !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(event.key)) {
            event.preventDefault();
            return;
        }

        // Prevent typing more than maxLength
        //   if (maxLength && currentValue.length >= maxLength && !['Backspace', 'Delete'].includes(event.key)) {
        //     event.preventDefault();
        //   }
    }

    allowEmail(e: KeyboardEvent) {
        const allowedKeys = ['Backspace', 'Tab', 'ArrowLeft', 'ArrowRight', 'Delete'];
        const emailRegex = /^[a-zA-Z0-9@._-]$/;
        if (!emailRegex.test(e.key) && !allowedKeys.includes(e.key)) {
            e.preventDefault();
        }
    }
    closeSignupPopup(confirm: boolean = true) {
        if (confirm) {
            this.confrimservice.confirm({
                message: this.translate.transform('APP_DELETE_CANCEL'),
                key: 'Cancel',
                accept: async () => this.closeSignup.emit()
            });
        } else this.closeSignup.emit();
    }
}
function closeLoginWindow() {
    throw new Error('Function not implemented.');
}
