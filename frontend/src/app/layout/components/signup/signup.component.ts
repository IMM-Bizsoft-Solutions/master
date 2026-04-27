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
import { HttpClient } from '@angular/common/http';
import { TranslatePipe, TranslateModule } from '@ngx-translate/core';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DropdownModule } from 'primeng/dropdown';

@Component({
    selector: 'app-signup',
    standalone: true,
    imports: [CommonModule, DropdownModule, FormsModule, Dialog, MessageModule, ConfirmDialogModule, InputTextModule, TranslateModule, PasswordModule, ButtonModule],
    templateUrl: './signup.component.html',
    styleUrls: ['./signup.component.scss'],
    providers: [TranslatePipe, ConfirmationService, MessageService]
})
export class SignupComponent implements OnInit {
    @Output() signupSuccess = new EventEmitter<void>();
    @Output() closeSignup = new EventEmitter<void>();
    @Output() paymentSuccess = new EventEmitter<void>();
    @Input() planType: string = '';
    @Input() visible: boolean = true;

    user: any = {};
    formSubmitted: boolean = false;
    
    private translate = inject(TranslatePipe);
    private confirmService = inject(ConfirmationService);
    private http = inject(HttpClient);
    private messageService = inject(MessageService);
    private router = inject(Router);

    private apiUrl = 'http://localhost:8000/api/auth';

    async ngOnInit(): Promise<void> {
        this.clearForm();
    }

    clearForm() {
        this.user = { firstName: '', lastName: '', username: '', email: '', mobile: '', countryCode: '' };
        this.formSubmitted = false;
    }

    isFieldInvalid(field: string): boolean {
        if (!this.formSubmitted) return false;
        const value = this.user[field];
        if (field === 'email') return !value || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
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
                messageDetail = this.translate.transform('SIGNUP.ALL_FLD_ERR_MSG');
            } else {
                if (firstField === 'email') {
                    if (!value) {
                        messageDetail = this.translate.transform('SIGNUP.VALIDATION.EMAIL_REQUIRED');
                    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
                        messageDetail = this.translate.transform('SIGNUP.INVALID_EMAIL');
                    }
                } else {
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
            user_name: this.user.username,
            useremail: this.user.email,
            first_name: this.user.firstName,
            last_name: this.user.lastName,
            mobile: this.user.mobile
        };

        this.http.post(`${this.apiUrl}/signup`, payload).toPromise().then((res: any) => {
            if (res && res.status === 'SUCCESS') {
                this.clearForm();
                this.messageService.add({ severity: 'success', summary: this.translate.transform('SIGNUP.SIGNUP_DONE'), detail: res.message });
                this.router.navigate(['/auth/login']);
            } else {
                this.messageService.add({ severity: 'error', summary: this.translate.transform('SIGNUP.SIGNUP_FAILED'), detail: res?.message });
            }
        }).catch((error: any) => {
            this.messageService.add({ severity: 'error', summary: this.translate.transform('SIGNUP.SIGNUP_FAILED'), detail: error?.error?.message });
        });
    }

    closeLoginWindow() {
        this.router.navigate(['/auth/login']);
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
        if (!/[0-9]/.test(event.key) && !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(event.key)) {
            event.preventDefault();
        }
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
            this.confirmService.confirm({
                message: this.translate.transform('APP_DELETE_CANCEL'),
                key: 'Cancel',
                accept: () => this.router.navigate(['/auth/login'])
            });
        } else {
            this.router.navigate(['/auth/login']);
        }
    }
}