import { Component, EventEmitter, inject, Input, OnInit, Output, NO_ERRORS_SCHEMA } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { MessageService } from 'primeng/api';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import { Dialog } from 'primeng/dialog';
import { HttpClient } from '@angular/common/http';
import { TranslatePipe, TranslateModule } from '@ngx-translate/core';

@Component({
    selector: 'app-confirm-password',
    standalone: true,
    imports: [CommonModule, FormsModule, Dialog, InputTextModule, TranslateModule, PasswordModule, ButtonModule],
    schemas: [NO_ERRORS_SCHEMA],
    templateUrl: './confirm-password.component.html',
    styleUrl: './confirm-password.component.scss',
    providers: [TranslatePipe, MessageService]
})
export class ConfirmPasswordComponent implements OnInit {
    @Output() signupSuccess = new EventEmitter<void>();
    @Output() closeSignup = new EventEmitter<void>();
    
    private translate = inject(TranslatePipe);
    private http = inject(HttpClient);
    private messageService = inject(MessageService);
    private router = inject(Router);
    
    user: any = {};
    @Input() visible: boolean = true;

    private apiUrl = 'http://localhost:8000/api/auth';

    constructor() {}

    ngOnInit(): void {
        this.clearForm();
    }

    async SendEmail() {
        // Redirect to reset password page
        this.router.navigate(['/auth/confirm-password']);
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