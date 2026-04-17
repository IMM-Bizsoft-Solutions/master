import { NgModule } from '@angular/core';
import { LoginComponent } from './login.component';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { GoogleSsoLoginComponent } from '../google-sso-login/google-sso-login.component';

@NgModule({
    imports: [CommonModule, ReactiveFormsModule, FormsModule, DialogModule, InputTextModule, ButtonModule, MessageModule],
    declarations: [LoginComponent, GoogleSsoLoginComponent],
    exports: [LoginComponent]
})
export class LoginModule {}
