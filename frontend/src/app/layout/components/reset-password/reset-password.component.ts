import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { Message } from 'primeng/message';
import { Card } from 'primeng/card';
import { ActivatedRoute, Router } from '@angular/router';
import { WebApiService } from '@/app-services/app-web-api-service';
import { TranslateModule } from '@ngx-translate/core';

@Component({
    selector: 'app-reset-password',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, PasswordModule, ButtonModule, Message, Card, TranslateModule],
    templateUrl: './reset-password.component.html'
})
export class ResetPasswordComponent implements OnInit {
    form = new FormGroup(
        {
            password: new FormControl('', [Validators.required, Validators.minLength(8)]),
            confirmPassword: new FormControl('', [Validators.required])
        },
        { validators: ResetPasswordComponent.passwordMatchValidator }
    );

    userId: string | null = null;
    token: string | null = null;
    loading = true;
    validToken = false;
    messageService: any;
    translate: any;

    constructor(
        private route: ActivatedRoute,
        private _webApiService: WebApiService,
        private router: Router
    ) {}

    async ngOnInit() {
        this.userId = this.route.snapshot.queryParamMap.get('u');
        this.token = this.route.snapshot.queryParamMap.get('t');
        try {
            const res: any = await this._webApiService.get(`Login/verify-user-token?userId=${this.userId}&token=${this.token}`);
            console.log('Verify Token Response:', res);
            this.validToken = res.status === 'SUCCESS';
        } catch (error) {
            console.error('Error verifying token:', error);
            this.validToken = false;
        } finally {
            this.loading = false;
        }
    }

    static passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
        const group = control as FormGroup;
        const pw = group.get('password')?.value;
        const cpw = group.get('confirmPassword')?.value;
        return pw === cpw ? null : { passwordMismatch: true };
    }

    async onSubmit() {
        if (this.form.valid && this.userId) {
            const payload = {
                userId: this.userId,
                confirmPassword: this.form.value.confirmPassword
            };

            const res: any = await this._webApiService.post('Login/reset-password', payload);

            if (res.status === 'SUCCESS') {
                this.router.navigate(['/web/home']);
                this.messageService.add({
                    severity: 'success',
                    summary: this.translate.transform('RESET_PASSWORD.PWD_UPDATED_SUCCESS'),
                    detail: res.message || this.translate.transform('RESET_PASSWORD.PLEASE_LOGIN')
                });
            } else {
                this.messageService.add({
                    severity: 'error',
                    summary: this.translate.transform('RESET_PASSWORD.FAILED_TO_UPDATE'),
                    detail: res.message || this.translate.transform('RESET_PASSWORD.PLEASE_TRY_AGAIN')
                });
            }
        } else {
            this.messageService.add({
                severity: 'error',
                summary: this.translate.transform('RESET_PASSWORD.FAILED_TO_UPDATE'),
                detail: this.translate.transform('RESET_PASSWORD.PLEASE_TRY_AGAIN')
            });
        }
    }
}
