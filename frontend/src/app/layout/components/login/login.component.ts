import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MessageService } from 'primeng/api';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { TranslatePipe, TranslateModule } from '@ngx-translate/core';
import { AuthService } from '../../../services/auth.service';

@Component({
    selector: 'app-login',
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
    templateUrl: './login.component.html',
    styleUrls: ['./login.component.scss'],
    providers: [MessageService, TranslatePipe]
})
export class LoginComponent implements OnInit {
    private translate = inject(TranslatePipe);
    private authService = inject(AuthService);
    private messageService = inject(MessageService);
    private router = inject(Router);

    username: string = '';
    password: string = '';

    ngOnInit() {
        if (this.authService.isAuthenticated()) {
            this.router.navigate(['/app/dashboard']);
        }
    }

    async onSubmit() {
        if (this.username.trim() === '' || this.password.trim() === '') {
            this.messageService.add({
                severity: 'warn',
                summary: this.translate.transform('LOGIN.VALIDATION'),
                detail: this.translate.transform('LOGIN.PLEASE_ENTER_USER_PWD')
            });
            return;
        }

        try {
            const res = await this.authService.login(this.username, this.password);
            if (res.status === 'SUCCESS') {
                this.messageService.add({ severity: 'success', summary: this.translate.transform('LOGIN.LOGIN_SUCCESS') });
                this.router.navigate(['/app/dashboard']);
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
}
