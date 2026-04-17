import { Component, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { MessageService } from 'primeng/api';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import { Dialog } from 'primeng/dialog';
import { WebApiService } from '@/app-services/app-web-api-service';
import { TranslatePipe, TranslateModule } from '@ngx-translate/core';

@Component({
    selector: 'app-confirm-password',
    imports: [CommonModule, FormsModule, Dialog, InputTextModule, TranslateModule, PasswordModule, ButtonModule],
    templateUrl: './confirm-password.component.html',
    styleUrl: './confirm-password.component.scss',
    providers: [TranslatePipe]
})
export class ConfirmPasswordComponent implements OnInit {
    @Output() signupSuccess = new EventEmitter<void>();
    @Output() closeSignup = new EventEmitter<void>();
    private translate = inject(TranslatePipe);
    user: any = {};
    @Input() visible: boolean = false;
    constructor(
        private webapiService: WebApiService,
        private messageService: MessageService,
        private location: Location,
        private router: Router
    ) {}
    ngOnInit(): void {
        this.clearForm();
    }
    SendEmail() {
        throw new Error('Method not implemented.');
    }
    closeforgetPopup() {
        this.closeSignup.emit();
    }

    clearForm() {
        this.user = {
            newPassworrd: '',
            confirmNewPassword: ''
        };
    }
}
