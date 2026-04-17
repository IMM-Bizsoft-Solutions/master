import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { MessageService } from 'primeng/api';
import { Router } from '@angular/router';
import { AuthService } from '@/app-services/auth.service';
import { WebApiService } from '@/app-services/app-web-api-service';
import { PlanTypeService } from '@/app-services/plan-type.service';
import { TranslateModule, TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'app-login',
    standalone: false,
    templateUrl: './login.component.html',
    styleUrls: ['./login.component.scss'],
    providers: [TranslatePipe]
})
export class LoginComponent {
    @Input() visible: boolean = false;
    // @Output() visibleChange = new EventEmitter<boolean>();
    @Output() openSignup = new EventEmitter<string>();
    @Output() openPayment = new EventEmitter<string>();

    private translate = inject(TranslatePipe);
    username: string = '';
    password: string = '';

    constructor(
        private _webApiService: WebApiService,
        private messageService: MessageService,
        private router: Router,
        private authService: AuthService,
        private planservice: PlanTypeService
    ) {}

    // onDialogHide() {
    //     this.visible = false;
    //     this.visibleChange.emit(false);
    // }

    // onVisibleChange(event: boolean) {
    //     if (!event) {
    //         this.closeLoginWindow();
    //     }
    // }

    // handleSSOSuccess(planType: string) {
    //     this.visible = false;
    //     this.visibleChange.emit(false);
    //     this.openPayment.emit(planType);
    // }

    async onSubmit() {
        if (this.username.trim() === '' || this.password.trim() === '') {
            this.messageService.add({
                severity: 'warn',
                summary: this.translate.transform('LOGIN.VALIDATION'),
                detail: this.translate.transform('LOGIN.PLEASE_ENTER_USER_PWD')
            });
            return;
        }

        const userCredentials = {
            userName: this.username,
            password: this.password
        };

        let res = await this.authService.signIn(userCredentials);
        if (res.status) {
            this.messageService.add({ severity: 'success', summary: this.translate.transform('LOGIN.LOGIN_SUCCESS') });
            if (res.returnUrl != '') this.router.navigate([res.returnUrl], { state: res.returnState });
            this.closeLoginWindow();
        } else {
            this.messageService.add({
                severity: 'error',
                summary: this.translate.transform('LOGIN.LOGIN_FAILED'),
                detail: res?.message || this.translate.transform('LOGIN.INVALID_CRED')
            });
        }
    }

    closeLoginWindow() {
        this.authService.loginPop(false);
    }

    openSignUp(event: Event, planType?: any): void {
        event.preventDefault();
        planType = this.planservice.getPlanType();
        console.log('plan get from pvt', planType);
        //const planType = localStorage.getItem('selectedPlan');
        this.router.navigate(['app/pvtregistrations'], {});
        this.openSignup.emit(planType);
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
            usernameOrEmail: this.username
        };

        const res: any = await this._webApiService.post('Login/forgot-password', payload);

        if (res.status === 'SUCCESS') {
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
                detail: res.message || this.translate.transform('LOGIN.ENTER_VALID_USER_EMAIL_ID')
            });
        }
    }
}
