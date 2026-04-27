import { Component, EventEmitter, inject, Input, Output, NO_ERRORS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MessageService } from 'primeng/api';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [CommonModule],
    schemas: [NO_ERRORS_SCHEMA],
    templateUrl: './login.component.html',
    styleUrls: ['./login.component.scss'],
    providers: [MessageService, TranslatePipe]
})
export class LoginComponent {
    @Input() visible: boolean = true;
    @Output() openSignup = new EventEmitter<string>();
    @Output() openPayment = new EventEmitter<string>();

    private translate = inject(TranslatePipe);
    private http = inject(HttpClient);
    username: string = '';
    password: string = '';

    private apiUrl = 'http://localhost:8000/api/auth';

    constructor(
        private messageService: MessageService,
        private router: Router
    ) {}

    async onSubmit() {
        if (this.username.trim() === '' || this.password.trim() === '') {
            this.messageService.add({
                severity: 'warn',
                summary: this.translate.transform('LOGIN.VALIDATION'),
                detail: this.translate.transform('LOGIN.PLEASE_ENTER_USER_PWD')
            });
            return;
        }

        const payload = {
            email: this.username,
            password: this.password
        };

        try {
            const res: any = await this.http.post(`${this.apiUrl}/login`, payload).toPromise();
            if (res && res.status === 'SUCCESS') {
                this.messageService.add({ severity: 'success', summary: this.translate.transform('LOGIN.LOGIN_SUCCESS') });
                if (res.result?.access_token) {
                    localStorage.setItem('access_token', res.result.access_token);
                }
                this.closeLoginWindow();
                this.router.navigate(['/ledgers']);
            } else {
                this.messageService.add({
                    severity: 'error',
                    summary: this.translate.transform('LOGIN.LOGIN_FAILED'),
                    detail: res?.message || this.translate.transform('LOGIN.INVALID_CRED')
                });
            }
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: this.translate.transform('LOGIN.LOGIN_FAILED'),
                detail: error?.error?.message || this.translate.transform('LOGIN.INVALID_CRED')
            });
        }
    }

    closeLoginWindow() {
        this.visible = false;
    }

    openSignUp(event: Event): void {
        event.preventDefault();
        this.router.navigate(['/auth/signup']);
    }

    openForgotPassword(event: Event) {
        event.preventDefault();
        this.router.navigate(['/auth/forgot-pwd']);
    }

    visibleChange(event: any) {
        if (!event) this.closeLoginWindow();
    }

    async onForgotPassword(event: Event) {
        event.preventDefault();

        if (this.username.trim() === '') {
            this.messageService.add({
                severity: 'warn',
                summary: this.translate.transform('LOGIN.VALIDATION'),
                detail: this.translate.transform('LOGIN.PLEASE_ENTER_USER_EMAIL')
            });
            return;
        }

        const payload = {
            email: this.username
        };

        try {
            const res: any = await this.http.post(`${this.apiUrl}/send-password-email`, payload).toPromise();
            if (res && res.status === 'SUCCESS') {
                this.messageService.add({
                    severity: 'success',
                    summary: this.translate.transform('LOGIN.PASSWORD_LINK_PROCEEDED'),
                    detail: res.message || this.translate.transform('LOGIN.CHECK_YOUR_EMAIL_ID')
                });
                this.closeLoginWindow();
            } else {
                this.messageService.add({
                    severity: 'error',
                    summary: this.translate.transform('LOGIN.VALIDATION'),
                    detail: res?.message || this.translate.transform('LOGIN.ENTER_VALID_USER_EMAIL_ID')
                });
            }
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: this.translate.transform('LOGIN.VALIDATION'),
                detail: error?.error?.message || this.translate.transform('LOGIN.ENTER_VALID_USER_EMAIL_ID')
            });
        }
    }
}