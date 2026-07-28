import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MessageService } from 'primeng/api';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { TranslatePipe, TranslateModule } from '@ngx-translate/core';
import { WebApiService } from '../../../services/app-web-api.service';

@Component({
    selector: 'app-forgot-password',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        RouterModule,
        InputTextModule,
        ButtonModule,
        ToastModule,
        TranslateModule
    ],
    templateUrl: './forgot-password.component.html',
    providers: [MessageService, TranslatePipe]
})
export class ForgotPasswordComponent implements OnInit {
    private translate = inject(TranslatePipe);
    private api = inject(WebApiService);
    private messageService = inject(MessageService);
    private router = inject(Router);

    email: string = '';
    loading: boolean = false;

    ngOnInit(): void {
        if (localStorage.getItem('access_token')) {
            this.router.navigate(['/app/ledgers']);
        }
    }

    async onSubmit() {
        if (!this.email || this.email.trim() === '') {
            this.messageService.add({
                severity: 'warn',
                summary: this.translate.transform('LOGIN.VALIDATION'),
                detail: this.translate.transform('LOGIN.PLEASE_ENTER_USER_EMAIL')
            });
            return;
        }

        this.loading = true;
        const payload = {
            email: this.email
        };

        try {
            const res: any = await this.api.post('auth/send-password-email', payload);
            if (res && res.status === 'SUCCESS') {
                this.messageService.add({
                    severity: 'success',
                    summary: 'Success',
                    detail: res.message || 'Password setup email sent successfully.'
                });
                this.email = '';
                setTimeout(() => {
                    this.router.navigate(['/auth/login']);
                }, 2000);
            } else {
                this.messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: res?.message || 'Failed to send password setup email.'
                });
            }
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: error?.error?.message || 'An error occurred while requesting reset link.'
            });
        } finally {
            this.loading = false;
        }
    }
}
