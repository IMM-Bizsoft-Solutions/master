import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextarea } from 'primeng/inputtextarea';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TooltipModule } from 'primeng/tooltip';
import { FluidModule } from 'primeng/fluid';
import { DrawerModule } from 'primeng/drawer';
import { InputNumberModule } from 'primeng/inputnumber';
import { SelectModule } from 'primeng/select';
import { CalendarModule } from 'primeng/calendar';
import { MessageService, ConfirmationService } from 'primeng/api';
import { WebApiService } from '../../../services/app-web-api.service';
import { AppLovService } from '../../../services/app-lov.service';
import { Ledger, LedgerFormData } from '../../../models/ledger.model';
import { TranslatePipe, TranslateModule } from '@ngx-translate/core';
import { InputIconModule } from 'primeng/inputicon';
import { IconFieldModule } from 'primeng/iconfield';
import { HasPermissionDirective } from '../../../directives/has-permission.directive';

@Component({
  selector: 'app-ledger',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TableModule,
    ButtonModule,
    RippleModule,
    InputTextModule,
    InputTextarea,
    ToastModule,
    ConfirmDialogModule,
    TooltipModule,
    FluidModule,
    DrawerModule,
    InputNumberModule,
    SelectModule,
    CalendarModule,
    TranslateModule,
    InputIconModule,
    IconFieldModule,
    HasPermissionDirective
  ],
  templateUrl: './ledger.component.html',
  providers: [MessageService, ConfirmationService, TranslatePipe, DatePipe]
})
export class LedgerComponent implements OnInit {
  ledgers: Ledger[] = [];
  searchTerm = '';
  loading = false;
  drawerVisible = false;
  isEditMode = false;
  selectedLedgerId: string | null = null;

  activityDrawerVisible = false;
  ledgerTransactions: any[] = [];
  selectedLedgerName = '';
  activityLoading = false;
  form!: FormGroup;
  submitted = false;

  allLedgerGroups: any[] = [];
  primaryOptions: any[] = [];
  mainOptions: any[] = [];
  subOptions: any[] = [];
  selectedPrimaryId: string | null = null;
  selectedMainId: string | null = null;

  balanceTypeOptions: any[] = [];

  private api = inject(WebApiService);
  private appLov = inject(AppLovService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private translate = inject(TranslatePipe);
  private fb = inject(FormBuilder);
  private datePipe = inject(DatePipe);

  async ngOnInit() {
    this.initForm();
    await this.loadLedgerGroups();
    await this.loadBalanceTypeOptions();
    await this.loadLedgers();
  }

  async loadBalanceTypeOptions() {
    try {
      const data = await this.appLov.getLovByGrpCode(['BALANCE_TYPE']);
      this.balanceTypeOptions = (data['BALANCE_TYPE'] || []).map(item => ({ label: item.text, value: item.value }));
    } catch {
      this.messageService.add({ severity: 'warn', summary: 'Warning', detail: 'Failed to load balance type options' });
    }
  }

  initForm() {
    this.form = this.fb.group({
      name: ['', Validators.required],
      ledger_group_id: [null],
      balance_type: [null],
      opening_balance: [null],
      opening_balance_date: [null],
      description: ['']
    });
  }

  async loadLedgerGroups() {
    try {
      const res: any = await this.api.get('ledger-groups');
      this.allLedgerGroups = res.result || res || [];
      this.primaryOptions = this.allLedgerGroups
        .filter((g: any) => g.key_group === 'P')
        .map((g: any) => ({ label: g.name, value: g.id }));
    } catch {
      this.messageService.add({ severity: 'warn', summary: this.translate.transform('APP_WARNING'), detail: this.translate.transform('LEDGER_MASTER.LEDGER_LOAD_GROUPS_ERROR') });
    }
  }

  async loadLedgers() {
    this.loading = true;
    try {
      const res: any = await this.api.get('ledgers');
      this.ledgers = res.result || res || [];
    } catch {
      this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: this.translate.transform('LEDGER_MASTER.LEDGER_LOAD_ERROR') });
    } finally {
      this.loading = false;
    }
  }

  filterLedgers(event: any, dt: any) {
    dt.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }

  getLedgerGroupName(id: string | null): string {
    if (!id) return '-';
    const group = this.allLedgerGroups.find((g: any) => g.id === id);
    return group ? group.name : '-';
  }

  async showLedgerActivity(ledger: Ledger) {
    this.selectedLedgerName = ledger.name;
    this.ledgerTransactions = [];
    this.activityLoading = true;
    this.activityDrawerVisible = true;
    try {
      const res: any = await this.api.get('vouchers/ledger/' + ledger.id);
      this.ledgerTransactions = res.result || res || [];
    } catch {
      this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: 'Failed to load transactions' });
    } finally {
      this.activityLoading = false;
    }
  }

  closeActivityDrawer() {
    this.activityDrawerVisible = false;
    this.ledgerTransactions = [];
    this.selectedLedgerName = '';
  }

  showAddDrawer() {
    this.isEditMode = false;
    this.selectedLedgerId = null;
    this.submitted = false;
    this.selectedPrimaryId = null;
    this.selectedMainId = null;
    this.mainOptions = [];
    this.subOptions = [];
    this.form.reset({ name: '', balance_type: null, opening_balance: null, opening_balance_date: null, description: '' });
    this.drawerVisible = true;
  }

  showEditDrawer(ledger: Ledger) {
    this.isEditMode = true;
    this.selectedLedgerId = ledger.id;
    this.submitted = false;

    this.form.patchValue({
      name: ledger.name || '',
      balance_type: ledger.balance_type,
      opening_balance: ledger.opening_balance,
      opening_balance_date: ledger.opening_balance_date ? new Date(ledger.opening_balance_date) : null,
      description: ledger.description || '',
      ledger_group_id: ledger.ledger_group_id
    });

    const subGroup = this.allLedgerGroups.find((g: any) => g.id === ledger.ledger_group_id);
    if (subGroup) {
      const mainGroup = this.allLedgerGroups.find((g: any) => g.id === subGroup.parent_id);
      if (mainGroup) {
        const primaryGroup = this.allLedgerGroups.find((g: any) => g.id === mainGroup.parent_id);
        if (primaryGroup) {
          this.selectedPrimaryId = primaryGroup.id;
          this.mainOptions = this.allLedgerGroups
            .filter((g: any) => g.key_group === 'M' && g.parent_id === this.selectedPrimaryId)
            .map((g: any) => ({ label: g.name, value: g.id }));

          this.selectedMainId = mainGroup.id;
          this.subOptions = this.allLedgerGroups
            .filter((g: any) => g.key_group === 'S' && g.parent_id === this.selectedMainId)
            .map((g: any) => ({ label: g.name, value: g.id }));
        }
      }
    }

    this.drawerVisible = true;
  }

  closeDrawer() {
    this.drawerVisible = false;
    this.submitted = false;
    this.selectedPrimaryId = null;
    this.selectedMainId = null;
    this.mainOptions = [];
    this.subOptions = [];
  }

  onPrimaryChange(event: any) {
    this.selectedPrimaryId = event.value;
    this.selectedMainId = null;
    this.mainOptions = this.allLedgerGroups
      .filter((g: any) => g.key_group === 'M' && g.parent_id === this.selectedPrimaryId)
      .map((g: any) => ({ label: g.name, value: g.id }));
    this.subOptions = [];
    this.form.patchValue({ ledger_group_id: null });
  }

  onMainChange(event: any) {
    this.selectedMainId = event.value;
    this.subOptions = this.allLedgerGroups
      .filter((g: any) => g.key_group === 'S' && g.parent_id === this.selectedMainId)
      .map((g: any) => ({ label: g.name, value: g.id }));
    this.form.patchValue({ ledger_group_id: null });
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

  async onSubmit() {
    this.submitted = true;
    if (this.form.invalid) return;

    this.loading = true;
    const formValue = this.form.value;
    const formData: LedgerFormData = {
      name: formValue.name,
      ledger_group_id: formValue.ledger_group_id,
      balance_type: formValue.balance_type,
      opening_balance: formValue.opening_balance,
      opening_balance_date: this.formatDate(formValue.opening_balance_date),
      description: formValue.description,
      active: 'Y'
    };

    try {
      if (this.isEditMode && this.selectedLedgerId) {
        await this.api.put('ledgers/' + this.selectedLedgerId, formData);
        this.messageService.add({ severity: 'success', summary: this.translate.transform('APP_SUCCESS'), detail: this.translate.transform('LEDGER_MASTER.LEDGER_UPDATE_SUCCESS') });
      } else {
        await this.api.post('ledgers', formData);
        this.messageService.add({ severity: 'success', summary: this.translate.transform('APP_SUCCESS'), detail: this.translate.transform('LEDGER_MASTER.LEDGER_SAVE_SUCCESS') });
      }
      this.closeDrawer();
      await this.loadLedgers();
    } catch {
      const key = this.isEditMode ? 'LEDGER_MASTER.LEDGER_UPDATE_ERROR' : 'LEDGER_MASTER.LEDGER_SAVE_ERROR';
      this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: this.translate.transform(key) });
    } finally {
      this.loading = false;
    }
  }

  confirmDelete(ledger: Ledger) {
    this.confirmationService.confirm({
      key: 'DeleteLedger',
      message: this.translate.transform('LEDGER_MASTER.LEDGER_DELETE_CONF'),
      header: this.translate.transform('APP_CONFIRMATION'),
      icon: 'pi pi-exclamation-triangle',
      accept: () => this.deleteLedger(ledger)
    });
  }

  async deleteLedger(ledger: Ledger) {
    if (!ledger.id) return;
    this.loading = true;
    try {
      await this.api.delete('ledgers/' + ledger.id);
      this.messageService.add({ severity: 'success', summary: this.translate.transform('APP_SUCCESS'), detail: this.translate.transform('LEDGER_MASTER.LEDGER_DELETE_SUCCESS') });
      await this.loadLedgers();
    } catch {
      this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: this.translate.transform('LEDGER_MASTER.LEDGER_DELETE_ERROR') });
    } finally {
      this.loading = false;
    }
  }

  clear(table: any) {
    table.clear();
  }

  get f() {
    return this.form.controls;
  }
}
