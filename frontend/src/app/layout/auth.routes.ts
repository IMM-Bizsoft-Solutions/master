import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { AuthLayout } from './components/app.authlayout';
import { SignupComponent } from './components/signup/signup.component';
import { PaymentComponent } from './components/payment/payment.component';
import { ConfirmPasswordComponent } from './components/confirm-password/confirm-password.component';
import { ResetPasswordComponent } from './components/reset-password/reset-password.component';

export const authRoutes: Routes = [
    {
        path: '',
        component: AuthLayout,
        children: [
            { path: '', redirectTo: 'login', pathMatch: 'full' },
            { path: 'login', component: LoginComponent },
            { path: 'signup', component: SignupComponent },
            { path: 'payment', component: PaymentComponent },
            { path: 'forgot-pwd', component: ConfirmPasswordComponent },
            { path: 'confirm-password', component: ResetPasswordComponent }
        ]
    }
];
