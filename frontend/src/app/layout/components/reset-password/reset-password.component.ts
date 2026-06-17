import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { CardModule } from 'primeng/card';
import { ToastModule } from 'primeng/toast';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { MessageService } from 'primeng/api';
import { TranslateModule } from '@ngx-translate/core';
import { environment } from '../../../../environments/environment';

@Component({
    selector: 'app-reset-password',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        PasswordModule,
        ButtonModule,
        MessageModule,
        CardModule,
        ToastModule,
        RouterModule,
        TranslateModule
    ],
    templateUrl: './reset-password.component.html',
    providers: [MessageService]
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
    errorMessage: string = '';
    successMessage: string = '';

    private apiUrl = `${environment.apiUrl}/auth`;

    constructor(
        private route: ActivatedRoute,
        private http: HttpClient,
        private router: Router,
        private messageService: MessageService
    ) {}

    async ngOnInit() {
        this.userId = this.route.snapshot.queryParamMap.get('u');
        this.token = this.route.snapshot.queryParamMap.get('t');

        if (!this.userId || !this.token) {
            this.errorMessage = 'Invalid link';
            this.loading = false;
            return;
        }

        try {
            const res: any = await this.http.get(`${this.apiUrl}/verify-token?user_id=${this.userId}&token=${this.token}`).toPromise();
            console.log('Verify Token Response:', res);
            if (res && res.status === 'SUCCESS') {
                this.validToken = true;
            } else {
                this.errorMessage = res?.message || 'Invalid or expired link';
            }
        } catch (error: any) {
            console.error('Error verifying token:', error);
            this.errorMessage = error?.error?.message || 'Link has expired';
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
                user_id: this.userId,
                confirm_password: this.form.value.confirmPassword
            };

            try {
                const res: any = await this.http.post(`${this.apiUrl}/reset-password`, payload).toPromise();

                if (res && res.status === 'SUCCESS') {
                    this.messageService.add({
                        severity: 'success',
                        summary: 'Success',
                        detail: 'Password created successfully'
                    });
                    this.router.navigate(['/app/ledgers']);
                } else {
                    this.messageService.add({
                        severity: 'error',
                        summary: 'Error',
                        detail: res?.message || 'Failed to update password'
                    });
                }
            } catch (error: any) {
                this.messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: error?.error?.message || 'Failed to update password'
                });
            }
        } else {
            this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: 'Please fill all fields correctly'
            });
        }
    }
}