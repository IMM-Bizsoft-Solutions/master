import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextarea } from 'primeng/inputtextarea';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';
import { FluidModule } from 'primeng/fluid';
import { DrawerModule } from 'primeng/drawer';
import { InputNumberModule } from 'primeng/inputnumber';
import { CalendarModule } from 'primeng/calendar';
import { SplitButtonModule } from 'primeng/splitbutton';
import { MessageService } from 'primeng/api';
import { MenuItem } from 'primeng/api';
import { WebApiService } from '../../../services/app-web-api.service';
import { TranslatePipe, TranslateModule } from '@ngx-translate/core';
import { InputIconModule } from 'primeng/inputicon';
import { IconFieldModule } from 'primeng/iconfield';

@Component({
  selector: 'app-journal',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ReactiveFormsModule,
    TableModule, ButtonModule, RippleModule, InputTextModule,
    InputTextarea, ToastModule, TooltipModule,
    FluidModule,     DrawerModule, InputNumberModule,
    CalendarModule, SplitButtonModule,
    TranslateModule, InputIconModule, IconFieldModule
  ],
  templateUrl: './journal.component.html',
  providers: [MessageService, TranslatePipe, DatePipe]
})
export class JournalComponent implements OnInit {
  vouchers: any[] = [];
  loading = false;
  drawerVisible = false;
  isEditMode = false;
  selectedVoucherId: string | null = null;
  voucherStatus: string | null = null;
  form!: FormGroup;
  submitted = false;

  ledgerList: any[] = [];
  saveOptions: MenuItem[] = [];

  ledgerLookupVisible = false;
  ledgerLookupRowIndex = -1;
  ledgerSearchTerm = '';

  private api = inject(WebApiService);
  private messageService = inject(MessageService);
  private translate = inject(TranslatePipe);
  private fb = inject(FormBuilder);
  private datePipe = inject(DatePipe);

  async ngOnInit() {
    this.initSaveOptions();
    this.initForm();
    await this.loadLedgers();
    await this.loadVouchers();
  }

  initSaveOptions() {
    this.saveOptions = [
      {
        label: 'Save & Post',
        icon: 'pi pi-check',
        command: () => this.saveAndPost()
      }
    ];
  }

  get details(): FormArray {
    return this.form.get('details') as FormArray;
  }

  initForm() {
    this.form = this.fb.group({
      voucher_no: [{ value: '', disabled: true }],
      voucher_date: ['', Validators.required],
      reference_no: [''],
      narration: [''],
      total_debit: [{ value: 0, disabled: true }],
      total_credit: [{ value: 0, disabled: true }],
      details: this.fb.array([])
    });
  }

  createDetailRow(lineNo: number, ledgerId: string = '', debit: number = 0, credit: number = 0, remarks: string = ''): FormGroup {
    const ledger = this.getLedgerById(ledgerId);
    return this.fb.group({
      line_no: [lineNo],
      ledger_id: [ledgerId, Validators.required],
      ledger_name: [{ value: ledger ? ledger.name : '', disabled: true }],
      debit_amount: [debit],
      credit_amount: [credit],
      remarks: [remarks]
    });
  }

  getLedgerById(id: string): any {
    return this.ledgerList.find(l => l.id === id) || null;
  }

  addDetailRow() {
    const nextLine = this.details.length + 1;
    this.details.push(this.createDetailRow(nextLine));
  }

  removeDetailRow(index: number) {
    if (this.details.length <= 1) return;
    this.details.removeAt(index);
    this.details.controls.forEach((c, i) => c.get('line_no')?.setValue(i + 1));
    this.recalcTotals();
  }

  recalcTotals() {
    let totalDr = 0;
    let totalCr = 0;
    for (const ctrl of this.details.controls) {
      totalDr += Number(ctrl.get('debit_amount')?.value || 0);
      totalCr += Number(ctrl.get('credit_amount')?.value || 0);
    }
    this.form.patchValue({
      total_debit: totalDr,
      total_credit: totalCr
    }, { emitEvent: false });
  }

  showLedgerLookup(index: number) {
    if (this.isEditMode && this.voucherStatus !== 'DRAFT') return;
    this.ledgerLookupRowIndex = index;
    this.ledgerSearchTerm = '';
    this.ledgerLookupVisible = true;
  }

  selectLedger(ledger: any) {
    const row = this.details.at(this.ledgerLookupRowIndex);
    if (row) {
      row.get('ledger_id')?.setValue(ledger.id);
      row.get('ledger_name')?.setValue(ledger.name);
    }
    this.ledgerLookupVisible = false;
    this.ledgerLookupRowIndex = -1;
  }

  get filteredLedgers(): any[] {
    if (!this.ledgerSearchTerm) return this.ledgerList;
    const term = this.ledgerSearchTerm.toLowerCase();
    return this.ledgerList.filter(l =>
      l.name.toLowerCase().includes(term)
    );
  }

  async loadVouchers() {
    this.loading = true;
    try {
      const res: any = await this.api.get('vouchers?voucher_type=JOURNAL');
      this.vouchers = res.result || res || [];
    } catch {
      this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: this.translate.transform('JOURNAL.LOAD_ERROR') });
    } finally {
      this.loading = false;
    }
  }

  async loadLedgers() {
    try {
      const res: any = await this.api.get('ledgers');
      this.ledgerList = res.result || res || [];
    } catch {
      this.messageService.add({ severity: 'warn', summary: 'Warning', detail: 'Failed to load ledgers' });
    }
  }

  filterVouchers(event: any, dt: any) {
    dt.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }

  showAddDrawer() {
    this.isEditMode = false;
    this.selectedVoucherId = null;
    this.voucherStatus = null;
    this.submitted = false;
    this.initForm();
    this.addDetailRow();
    this.addDetailRow();
    this.drawerVisible = true;
  }

  async showEditDrawer(v: any) {
    this.isEditMode = true;
    this.selectedVoucherId = v.id;
    this.voucherStatus = v.voucherStatus;
    this.submitted = false;
    this.initForm();
    try {
      const res: any = await this.api.get('vouchers/' + v.id);
      const data = res.result || res;
      this.form.patchValue({
        voucher_no: data.voucherNo || '',
        voucher_date: data.voucherDate ? new Date(data.voucherDate) : '',
        reference_no: data.referenceNo || '',
        narration: data.narration || '',
        total_debit: data.totalDebit || 0,
        total_credit: data.totalCredit || 0
      });
      const detailsArray = data.details || [];
      while (this.details.length) this.details.removeAt(0);
      detailsArray.forEach((d: any) => {
        const ledger = this.getLedgerById(d.ledgerId || '');
        this.details.push(this.createDetailRow(
          d.lineNo,
          d.ledgerId || '',
          d.debitAmount || 0,
          d.creditAmount || 0,
          d.remarks || ''
        ));
      });
      if (this.voucherStatus !== 'DRAFT') {
        this.form.disable();
      }
      this.drawerVisible = true;
    } catch {
      this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: 'Failed to load voucher' });
    }
  }

  closeDrawer() {
    this.drawerVisible = false;
    this.submitted = false;
  }

  private buildPayload() {
    const fv = this.form.getRawValue();
    return {
      voucher_date: fv.voucher_date instanceof Date
        ? this.datePipe.transform(fv.voucher_date, 'yyyy-MM-dd')
        : fv.voucher_date,
      reference_no: fv.reference_no || null,
      narration: fv.narration || null,
      total_debit: fv.total_debit,
      total_credit: fv.total_credit,
      created_by: 1,
      modified_by: this.isEditMode ? 1 : undefined,
      details: fv.details.map((d: any) => ({
        line_no: d.line_no,
        ledger_id: d.ledger_id,
        debit_amount: d.debit_amount || 0,
        credit_amount: d.credit_amount || 0,
        remarks: d.remarks || null,
        created_by: 1,
        modified_by: this.isEditMode ? 1 : undefined
      }))
    };
  }

  private validateBalances(): boolean {
    const dr = Number(this.form.getRawValue().total_debit);
    const cr = Number(this.form.getRawValue().total_credit);
    if (dr <= 0 || cr <= 0) {
      this.messageService.add({ severity: 'warn', summary: this.translate.transform('APP_WARNING'), detail: this.translate.transform('JOURNAL.BALANCE_ERROR') });
      return false;
    }
    if (Math.abs(dr - cr) > 0.01) {
      this.messageService.add({ severity: 'warn', summary: this.translate.transform('APP_WARNING'), detail: this.translate.transform('JOURNAL.BALANCE_ERROR') });
      return false;
    }
    return true;
  }

  async saveAsDraft() {
    this.submitted = true;
    if (this.form.invalid) return;
    if (this.details.length < 1) {
      this.messageService.add({ severity: 'warn', summary: this.translate.transform('APP_WARNING'), detail: this.translate.transform('JOURNAL.AT_LEAST_ONE_ROW') });
      return;
    }
    if (!this.validateBalances()) return;
    this.loading = true;
    const payload = this.buildPayload();
    try {
      if (this.isEditMode && this.selectedVoucherId) {
        await this.api.put('vouchers/' + this.selectedVoucherId, payload);
        this.messageService.add({ severity: 'success', summary: this.translate.transform('APP_SUCCESS'), detail: this.translate.transform('JOURNAL.UPDATE_SUCCESS') });
      } else {
        await this.api.post('vouchers?voucher_type=JOURNAL', payload);
        this.messageService.add({ severity: 'success', summary: this.translate.transform('APP_SUCCESS'), detail: this.translate.transform('JOURNAL.SAVE_SUCCESS') });
      }
      this.closeDrawer();
      await this.loadVouchers();
    } catch {
      const key = this.isEditMode ? 'JOURNAL.UPDATE_ERROR' : 'JOURNAL.SAVE_ERROR';
      this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: this.translate.transform(key) });
    } finally {
      this.loading = false;
    }
  }

  async saveAndPost() {
    await this.saveAsDraft();
    if (!this.selectedVoucherId) return;
    this.loading = true;
    try {
      await this.api.patch('vouchers/' + this.selectedVoucherId + '/post', {});
      this.messageService.add({ severity: 'success', summary: this.translate.transform('APP_SUCCESS'), detail: this.translate.transform('JOURNAL.POST_SUCCESS') });
      this.closeDrawer();
      await this.loadVouchers();
    } catch {
      this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: this.translate.transform('JOURNAL.POST_ERROR') });
    } finally {
      this.loading = false;
    }
  }

  async cancelVoucher() {
    if (!this.selectedVoucherId) return;
    this.loading = true;
    try {
      await this.api.patch('vouchers/' + this.selectedVoucherId + '/cancel', {});
      this.messageService.add({ severity: 'success', summary: this.translate.transform('APP_SUCCESS'), detail: this.translate.transform('JOURNAL.CANCEL_SUCCESS') });
      this.closeDrawer();
      await this.loadVouchers();
    } catch {
      this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: this.translate.transform('JOURNAL.CANCEL_ERROR') });
    } finally {
      this.loading = false;
    }
  }

  clear(table: any) { table.clear(); }
}
