import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TabViewModule } from 'primeng/tabview';
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';
import { InputTextModule } from 'primeng/inputtext';
import { InputSwitchModule } from 'primeng/inputswitch';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { TableModule } from 'primeng/table';
import { CheckboxModule } from 'primeng/checkbox';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { MessageModule } from 'primeng/message';
import { ToolbarModule } from 'primeng/toolbar';
import { FluidModule } from 'primeng/fluid';
import { DatePipe } from '@angular/common';
import { MessageService } from 'primeng/api';
import { WebApiService } from '../../../services/app-web-api.service';
import { AppLovService } from '../../../services/app-lov.service';
import { UserMaster, UserRoleMap, UserMasterFormData, UserRoleMapFormData } from '../../../models/user-master.model';
import { TranslatePipe, TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-manage-user',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule,
    TabViewModule,
    DropdownModule,
    CalendarModule,
    InputTextModule,
    InputSwitchModule,
    ButtonModule,
    ToastModule,
    TableModule,
    CheckboxModule,
    ProgressSpinnerModule,
    MessageModule,
    ToolbarModule,
    FluidModule,
    TranslateModule
  ],
  templateUrl: './manage-user.component.html',
  providers: [MessageService, TranslatePipe, DatePipe]
})
export class ManageUserComponent implements OnInit {
  form!: FormGroup;
  isEditMode: boolean = false;
  userId: string | null = null;
  submitted: boolean = false;
  loading: boolean = false;
  saving: boolean = false;
  activeTab: number = 0;
  
  roles: any[] = [];
  selectedRoles: string[] = [];
  selectAllChecked: boolean = false;
  
  genderOptions: any[] = [];
  maritalStatusOptions: any[] = [];

  private fb = inject(FormBuilder);
  private api = inject(WebApiService);
  private appLov = inject(AppLovService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private messageService = inject(MessageService);
  private translate = inject(TranslatePipe);
  private datePipe = inject(DatePipe);

  async ngOnInit() {
    this.initForm();
    await this.loadGenderOptions();
    
    this.userId = this.route.snapshot.params['id'] || null;
    this.isEditMode = !!this.userId;
    
    if (this.isEditMode) {
      await this.loadDataForEdit();
    } else {
      await this.loadRoles();
    }
  }
  
  async loadGenderOptions() {
    try {
      const data = await this.appLov.getLovByGrpCode(['GENDER', 'MARITAL_STATUS']);
      this.genderOptions = (data['GENDER'] || []).map((item: any) => ({ label: item.text, value: item.value }));
      this.maritalStatusOptions = (data['MARITAL_STATUS'] || []).map((item: any) => ({ label: item.text, value: item.value }));
    } catch {}
  }

  initForm() {
    this.form = this.fb.group({
      user_name: ['', [Validators.required, Validators.maxLength(100)]],
      user_email: ['', [Validators.required, Validators.maxLength(100), Validators.pattern(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/)]],
      first_name: ['', [Validators.required, Validators.maxLength(100)]],
      last_name: ['', [Validators.required, Validators.maxLength(100)]],
      profession: ['', [Validators.required, Validators.maxLength(100)]],
      nationality: ['', [Validators.required, Validators.maxLength(100)]],
      aca_qualification: ['', [Validators.required, Validators.maxLength(100)]],
      alt_email_id: ['', [Validators.required, Validators.maxLength(35)]],
      user_state: ['', [Validators.required, Validators.maxLength(15)]],
      gender: ['', Validators.required],
      marital_status: ['', Validators.required],
      dob: ['', Validators.required]
    });
  }

  async loadRoles() {
    try {
      const res: any = await this.api.get('roles');
      this.roles = res.result || res || [];
      this.selectedRoles = [];
    } catch {
      this.messageService.add({ severity: 'warn', summary: this.translate.transform('APP_WARNING'), detail: this.translate.transform('USER_MASTER.ROLE_LOAD_ERROR') });
    }
  }

  async loadDataForEdit() {
    if (!this.userId) return;
    
    this.loading = true;
    
    try {
      const [rolesRes, userRes] = await Promise.all([
        this.api.get<any>('roles'),
        this.api.get<any>('users/' + this.userId)
      ]);
      this.roles = rolesRes.result || rolesRes || [];
      const user: any = userRes.result || userRes;
      
      this.selectedRoles = (user.roles || []).map((r: any) => r.user_role_id);
      
      this.form.patchValue({
        user_name: user.user_name || '',
        user_email: user.user_email || '',
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        profession: user.profession || '',
        nationality: user.nationality || '',
        aca_qualification: user.aca_qualification || '',
        alt_email_id: user.alt_email_id || '',
        user_state: user.user_state || '',
        gender: user.gender || '',
        marital_status: user.marital_status || '',
        dob: user.dob ? new Date(user.dob) : null
      });
    } catch {
      this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: this.translate.transform('USER_MASTER.USER_LOAD_ERROR') });
    } finally {
      this.loading = false;
    }
  }

  async onSubmit() {
    this.submitted = true;
    
    if (this.form.invalid) {
      this.messageService.add({ severity: 'warn', summary: this.translate.transform('APP_WARNING'), detail: this.translate.transform('VALIDATION.VALIDATION_MSG') });
      this.activeTab = 0;
      return;
    }

    if (this.selectedRoles.length === 0) {
      this.messageService.add({ severity: 'warn', summary: this.translate.transform('APP_WARNING'), detail: this.translate.transform('USER_MASTER.ROLE_REQUIRED') });
      this.activeTab = 1;
      return;
    }
    
    this.saving = true;
    
    const userPayload = {
      user: {
        id: this.userId || undefined,
        user_name: this.form.value.user_name,
        user_email: this.form.value.user_email,
        first_name: this.form.value.first_name,
        last_name: this.form.value.last_name,
        profession: this.form.value.profession,
        nationality: this.form.value.nationality,
        aca_qualification: this.form.value.aca_qualification,
        alt_email_id: this.form.value.alt_email_id,
        user_state: this.form.value.user_state,
        user_type: 'S',
        gender: this.form.value.gender,
        marital_status: this.form.value.marital_status,
        dob: this.formatDate(this.form.value.dob),
        roles: []
      },
      roles: this.selectedRoles.map(roleId => ({ user_role_id: roleId }))
    };

    try {
      if (this.isEditMode && this.userId) {
        const updatePayload = {
          id: this.userId,
          user: userPayload.user,
          roles: userPayload.roles
        };
        await this.api.put('users/' + this.userId, updatePayload);
        this.messageService.add({ severity: 'success', summary: this.translate.transform('APP_SUCCESS'), detail: this.translate.transform('USER_MASTER.USER_UPDATE_SUCCESS') });
      } else {
        const createPayload = {
          user: { ...userPayload.user, id: undefined },
          roles: userPayload.roles
        };
        await this.api.post('users', createPayload);
        this.messageService.add({ severity: 'success', summary: this.translate.transform('APP_SUCCESS'), detail: this.translate.transform('USER_MASTER.USER_SUCCESS') });
      }
      this.saving = false;
      setTimeout(() => this.router.navigate(['/app/user-master']), 1500);
    } catch (err: any) {
      this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: err.error?.detail || this.translate.transform('USER_MASTER.USER_SAVE_ERROR') });
      this.saving = false;
    }
  }

  onCancel() {
    this.router.navigate(['/app/user-master']);
  }

  onRoleChange(roleId: string, checked: boolean) {
    if (checked) {
      if (!this.selectedRoles.includes(roleId)) {
        this.selectedRoles.push(roleId);
      }
    } else {
      this.selectedRoles = this.selectedRoles.filter(id => id !== roleId);
    }
    this.updateSelectAll();
  }

  onSelectAllChange(checked: boolean) {
    if (checked) {
      this.selectedRoles = this.roles.map((r: any) => r.id);
    } else {
      this.selectedRoles = [];
    }
  }

  isRoleChecked(roleId: string): boolean {
    return this.selectedRoles.includes(roleId);
  }

  updateSelectAll() {
    this.selectAllChecked = this.selectedRoles.length === this.roles.length && this.roles.length > 0;
  }

  formatDate(dateValue: any): string {
    if (!dateValue) return '';
    let date: Date;
    if (typeof dateValue === 'object' && dateValue instanceof Date) {
      date = dateValue;
    } else {
      date = new Date(dateValue);
    }
    if (isNaN(date.getTime())) return '';
    return this.datePipe.transform(date, 'yyyy-MM-dd') || '';
  }

  parseDate(dateStr: string | null): string | null {
    if (!dateStr) return null;
    return dateStr;
  }

  get f() {
    return this.form.controls;
  }
}