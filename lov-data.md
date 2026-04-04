# LOV-DATA.md - List of Values Master Documentation

**Project**: CAAiWeb  
**Version**: 1.0  
**Last Updated**: April 2026  
**Components**: lov-master, manage-lov-master

---

## TABLE OF CONTENTS

1. [Overview](#1-overview)
2. [API Endpoints](#2-api-endpoints)
3. [Data Model](#3-data-model)
4. [LOV-MASTER Component](#4-lov-master-component)
5. [MANAGE-LOV-MASTER Component](#5-manage-lov-master-component)
6. [Translation Keys](#6-translation-keys)
7. [Validation Rules](#7-validation-rules)
8. [Screen Flow](#8-screen-flow)
9. [Example Data](#9-example-data)
10. [Backend Logic](#10-backend-logic)

---

## 1. OVERVIEW

The **LOV (List of Values) Master** module manages dropdown options and configurable lists used throughout the application. It allows administrators to:

- Create new LOV groups
- Add/Edit/Delete LOV items within groups
- Set display order for items
- Maintain dropdown data used in forms

### Features
- Expandable table view showing all groups
- Inline editing for item values
- Duplicate detection (Value, Text, Display Order)
- Soft delete functionality
- Dynamic LOV caching

---

## 2. API ENDPOINTS

### Base URL
```
{FrmwkServiceUrl}
```

### Endpoints

| Endpoint | Method | Description | Parameters |
|---------|--------|-------------|------------|
| `Frmwk/fetchLovGroup` | GET | Get all unique LOV group codes | None |
| `Frmwk/fetchLovGroupByCode/{groupCode}` | GET | Get all items for a specific group | `groupCode` (string) |
| `Frmwk/saveLov` | POST | Save/Update/Delete LOV records | Array of LOVMaster objects |

### Example Requests

```typescript
// Get all LOV groups
const res = await this.webapiservice.get('Frmwk/fetchLovGroup');

// Get items for specific group
const res = await this.webapiservice.get('Frmwk/fetchLovGroupByCode/VISASTATUS');

// Save LOV data
const payload = [
    {
        group: 'VISASTATUS',
        text: 'Business Visa',
        value: 'B_VIS',
        active: 'Y',
        dispOrder: 1,
        keyType: 'U'
    }
];
const res = await this.webapiservice.post('Frmwk/saveLov', payload);
```

---

## 3. DATA MODEL

### LOVMaster Class

**File**: `src/app/app-services/app-model.ts`

```typescript
export class LOVMaster {
    group: string = '';       // Group code (e.g., "VISASTATUS", "OCCUPATIONTYPES")
    text: string = '';        // Display text shown in dropdowns (e.g., "Business Visa")
    value: string = '';       // Actual value stored in database (e.g., "B_VIS")
    active: string = '';       // 'Y' = Active, 'N' = Inactive
    dispOrder: number = 0;    // Display order for sorting (e.g., 1, 2, 3)
    keyType: string = '';     // 'U' = User-defined, 'S' = System
}
```

### Properties Description

| Property | Type | Required | Description | Example |
|----------|------|----------|-------------|---------|
| `group` | string | Yes | Unique identifier for the LOV group | `VISASTATUS` |
| `text` | string | Yes | Display text shown to users | `Business Visa` |
| `value` | string | Yes | Internal value stored in DB | `B_VIS` |
| `active` | string | Yes | Active status ('Y' or 'N') | `Y` |
| `dispOrder` | number | Yes | Sort order (positive integer) | `1` |
| `keyType` | string | No | Type: 'U'=User, 'S'=System | `U` |

---

## 4. LOV-MASTER COMPONENT

**File**: `src/app/apps/lov-master/lov-master.component.ts`

### Purpose
Displays a list of all LOV groups with expandable rows showing child items.

### Selector
```html
<app-lov-master></app-lov-master>
```

### Component Structure

```typescript
@Component({
    selector: 'app-lov-master',
    imports: [
        ButtonModule, InputTextModule, CommonModule, ConfirmDialogModule,
        TranslateModule, ToolbarModule, TableModule, RippleModule,
        InputIconModule, ContextMenuModule, ToastModule, IconFieldModule
    ],
    templateUrl: './lov-master.component.html',
    styleUrl: './lov-master.component.scss',
    providers: [TranslatePipe, MessageService, ConfirmationService]
})
export class LovMasterComponent implements OnInit {
    lovmasterlist: any[] = [];
    gridDetailsContextMenu: MenuItem[] = [];
    action: boolean = false;
    allowEdit!: boolean;
    allowDelete!: boolean;
}
```

### Properties

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `lovmasterlist` | `any[]` | `[]` | List of LOV groups |
| `gridDetailsContextMenu` | `MenuItem[]` | `[]` | Context menu items |
| `action` | `boolean` | `false` | Show action column |
| `allowEdit` | `boolean` | `undefined` | Enable edit action |
| `allowDelete` | `boolean` | `undefined` | Enable delete action |

### Methods

#### showlov()
```typescript
async showlov(): Promise<void> {
    const res = await this.webapiservice.get('Frmwk/fetchLovGroup');
    res.result.forEach((a: any) => {
        this.lovmasterlist.push({ group: a });
    });
    this.action = true;
    this.allowEdit = true;
    this.allowDelete = true;
}
```
**Purpose**: Fetch all LOV groups on component initialization.

---

#### listExpended(event)
```typescript
async listExpended(event: any): Promise<void> {
    const res = await this.webapiservice.get('Frmwk/fetchLovGroupByCode/' + event.data.group);
    event.data.listExpended = res.result;
}
```
**Purpose**: Fetch items when a row is expanded.

---

#### getGridDetailsContextMenu(event, cm, item)
```typescript
async getGridDetailsContextMenu(event: MouseEvent, cm: any, item: any): Promise<void> {
    this.gridDetailsContextMenu = [];
    cm.show(event);
    
    this.gridDetailsContextMenu.push({
        label: this.translate.transform('APP_EDIT'),
        icon: 'pi pi-pencil',
        disabled: !this.allowEdit,
        command: () => this.createOreditlovMaster(item.group)
    });

    this.gridDetailsContextMenu.push({
        label: this.translate.transform('APP_DELETE'),
        icon: 'pi pi-trash',
        disabled: !this.allowDelete,
        command: () => this.onDelete(item)
    });
}
```
**Purpose**: Build context menu with Edit and Delete options.

---

#### createOreditlovMaster(data?)
```typescript
async createOreditlovMaster(data?: any): Promise<void> {
    if (!this.allowEdit) {
        this.router.navigateByUrl('app/manage-lov-master');
    } else {
        this.router.navigate(['app/manage-lov-master'], {
            state: { group: data }
        });
    }
}
```
**Purpose**: Navigate to manage screen in create or edit mode.

---

#### onDelete(item)
```typescript
async onDelete(item: any): Promise<void> {
    if (this.allowDelete) {
        this.confrimservice.confirm({
            message: this.translate.transform('APP_DELETE_CONF'),
            key: 'DeleteLOV',
            accept: async () => {
                item.active = 'N';
                
                const cleanedData = {
                    id: item.id,
                    group: item.group,
                    text: item.text ?? '',
                    value: item.value ?? '',
                    keyType: item.keyType ?? '',
                    active: item.active,
                    dispOrder: item.dispOrder ?? 0
                };

                const payload = [cleanedData];
                const res = await this.webapiservice.post('Frmwk/saveLov', payload);

                if (res.status === 'SUCCESS') {
                    this.messageservice.add({
                        severity: 'success',
                        summary: 'Success',
                        detail: this.translate.transform('LOV_MASTER.LOV_DEL_MSG')
                    });
                    this.showlov();
                }
            }
        });
    }
}
```
**Purpose**: Soft delete (set active='N') an LOV item.

---

#### filter(table, event)
```typescript
filter(table: Table, event: Event): void {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
}
```
**Purpose**: Apply global search filter on the table.

---

### Template (HTML)

**File**: `src/app/apps/lov-master/lov-master.component.html`

```html
<div class="card flex flex-col gap-4 w-full">
    <!-- Header -->
    <div class="flex justify-between">
        <div class="font-semibold text-xl mb-4">
            {{ 'LOV_MASTER.LOV-MASTER' | translate }}
        </div>
        <p-button label="{{ 'APP_ADD' | translate }}" icon="pi pi-plus" 
            (click)="createOreditlovMaster()" />
    </div>

    <!-- Expandable Table -->
    <p-table
        #dt1
        [value]="lovmasterlist"
        responsiveLayout="stack"
        [paginator]="true"
        [rows]="10"
        [scrollable]="true"
        scrollHeight="flex"
        [globalFilterFields]="['group', 'keyType', 'description']"
        dataKey="group"
        (onRowExpand)="listExpended($event)"
        rowExpandMode="single"
    >
        <!-- Search & Filter -->
        <ng-template pTemplate="caption">
            <div class="flex justify-between items-center">
                <button pButton label="Clear" class="p-button-outlined" 
                    icon="pi pi-filter-slash" (click)="clear(dt1)"></button>
                <p-iconfield iconPosition="left" class="ml-auto">
                    <p-inputicon><i class="pi pi-search"></i></p-inputicon>
                    <input pInputText type="text" 
                        (input)="filter(dt1, $event)" 
                        placeholder="{{ 'LOV_MASTER.SEARCH_LOV' | translate }}" />
                </p-iconfield>
            </div>
        </ng-template>

        <!-- Header -->
        <ng-template pTemplate="header">
            <tr>
                <th pSortableColumn="group">
                    {{ 'LOV_MASTER.LOV_GROUP_CODE' | translate }}
                    <p-columnFilter type="text" field="group" display="menu" />
                </th>
                <th pSortableColumn="description">
                    {{ 'LOV_MASTER.LOV_DESCRIPTION' | translate }}
                    <p-columnFilter type="text" field="description" display="menu" />
                </th>
                <th *ngIf="action">{{ 'APP_ACTION' | translate }}</th>
            </tr>
        </ng-template>

        <!-- Body -->
        <ng-template #body let-item let-expanded="expanded">
            <tr [pSelectableRow]="item">
                <td>
                    <!-- Expand/Collapse Button -->
                    <p-button type="button" pRipple [pRowToggler]="item" 
                        severity="secondary" [rounded]="true" 
                        class="p-button-text p-button-rounded p-button-plain"
                        [icon]="expanded ? 'pi pi-chevron-down' : 'pi pi-chevron-right'" />
                    {{ item.group }}
                </td>
                <td>{{ item.description }}</td>
                <td *ngIf="action">
                    <p-contextMenu #cm appendTo="body" [model]="gridDetailsContextMenu"></p-contextMenu>
                    <button pButton pRipple icon="pi pi-ellipsis-v" 
                        (click)="getGridDetailsContextMenu($event, cm, item)" 
                        class="p-button-rounded p-button-text"></button>
                </td>
            </tr>
        </ng-template>

        <!-- Expanded Row Content -->
        <ng-template #expandedrow let-item>
            <tr>
                <td [attr.colspan]="7">
                    <p-table [value]="item.listExpended" [tableStyle]="{ 'min-width': '30rem' }"
                        scrollHeight="flex" [scrollable]="true" 
                        class="ui-state-highlight" responsiveLayout="stack">
                        
                        <ng-template pTemplate="header">
                            <tr>
                                <th>{{ 'LOV_MASTER.VALUE' | translate }}</th>
                                <th>{{ 'LOV_MASTER.TEXT' | translate }}</th>
                                <th>{{ 'LOV_MASTER.DIS_ORDER' | translate }}</th>
                            </tr>
                        </ng-template>

                        <ng-template pTemplate="body" let-det>
                            <tr>
                                <td>{{ det.value }}</td>
                                <td>{{ det.text }}</td>
                                <td>{{ det.dispOrder }}</td>
                            </tr>
                        </ng-template>
                    </p-table>
                </td>
            </tr>
        </ng-template>
    </p-table>

    <!-- Delete Confirmation -->
    <p-confirmDialog key="DeleteLOV" ...></p-confirmDialog>
</div>
```

### Table Features

| Feature | Implementation |
|---------|--------------|
| Expandable Rows | `(onRowExpand)="listExpended($event)"` |
| Global Search | `filterGlobal()` |
| Column Filters | `p-columnFilter` |
| Sorting | `pSortableColumn` |
| Pagination | `[paginator]="true" [rows]="10"` |
| Context Menu | `p-contextMenu` |
| Responsive | `responsiveLayout="stack"` |

---

## 5. MANAGE-LOV-MASTER COMPONENT

**File**: `src/app/apps/lov-master/manage-lov-master/manage-lov-master.component.ts`

### Purpose
Create or edit LOV groups with their items.

### Selector
```html
<app-manage-lov-master></app-manage-lov-master>
```

### Component Structure

```typescript
@Component({
    selector: 'app-manage-lov-master',
    imports: [
        CommonModule, ButtonModule, TranslateModule, FluidModule,
        ConfirmDialogModule, ToolbarModule, InputTextModule, TableModule,
        ToastModule, FormsModule
    ],
    templateUrl: './manage-lov-master.component.html',
    styleUrl: './manage-lov-master.component.scss',
    providers: [ConfirmationService, TranslatePipe]
})
export class ManageLovMasterComponent implements OnInit {
    showErrors = false;
    lovmaster: any;           // Form model
    lovmasterlist: any[] = []; // Items array
    showtable = false;         // Show/hide items table
    grupCode!: string;         // Original group code
    edit = false;              // Create vs Edit mode
}
```

### Properties

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `showErrors` | `boolean` | `false` | Show validation errors |
| `lovmaster` | `any` | `{}` | Form model for group details |
| `lovmasterlist` | `any[]` | `[]` | Array of LOV items |
| `showtable` | `boolean` | `false` | Show items table |
| `grupCode` | `string` | `undefined` | Original group code (edit mode) |
| `edit` | `boolean` | `false` | Edit mode flag |

### Form Model Structure

```typescript
lovmaster = {
    group: '',           // Group code (required)
    description: '',     // Description
    text: '',           // Text (legacy)
    value: '',          // Value (legacy)
    dispOrder: 0,       // Display order (legacy)
    active: '',         // Active status
    keyType: ''         // Key type
};
```

### Item Structure

```typescript
{
    group: 'VISASTATUS',
    description: 'Visa Types',
    value: 'B_VIS',
    text: 'Business Visa',
    dispOrder: 1,
    active: 'Y',
    keyType: 'U'
}
```

### Methods

#### ngOnInit()
```typescript
ngOnInit(): void {
    this.lovmaster = {
        group: '',
        description: '',
        text: '',
        value: '',
        dispOrder: 0,
        active: '',
        keyType: ''
    };

    if (history.state && history.state.group && history.state.group != '') {
        this.group = history.state.group;
        this.editlovdata();
    }
}
```
**Purpose**: Initialize form and check for edit mode from navigation state.

---

#### editlovdata()
```typescript
async editlovdata(): Promise<void> {
    if (this.group && this.group !== '') {
        const res: any = await this.webapiservice.get('Frmwk/fetchLovGroupByCode/' + this.group);
        
        this.lovmasterlist = res?.result || [];

        if (this.lovmasterlist.length > 0) {
            const grupdata = this.lovmasterlist[0];
            this.grupCode = grupdata.group;
            this.lovmaster.group = grupdata.group;
            this.showtable = true;
            this.edit = true;
        } else {
            this.lovmaster.group = this.group;
            this.grupCode = this.group;
            this.showtable = false;
        }
    }
}
```
**Purpose**: Fetch existing LOV items for edit mode.

---

#### addtable()
```typescript
async addtable(): Promise<void> {
    if (!this.showtable) this.showtable = true;

    this.lovmasterlist.push({
        group: this.lovmaster.group,
        description: this.lovmaster.description,
        value: '',
        text: '',
        dispOrder: 0,
        active: 'Y',
        keyType: 'U'
    });
}
```
**Purpose**: Add a new row to the items table.

---

#### deleteitem(deldata)
```typescript
async deleteitem(deldata: any): Promise<void> {
    this.confrimservice.confirm({
        message: this.translate.transform('APP_DELETE_CONF'),
        key: 'DeleteLOV',
        accept: async () => {
            if (this.edit) {
                if (deldata.id !== '00000000-0000-0000-0000-000000000000') {
                    deldata.active = 'N';  // Soft delete
                }
            }
            deldata._hidden = true;  // Hide from UI
        }
    });
}
```
**Purpose**: Delete an item (soft delete for existing records).

---

#### Submitlov()
```typescript
async Submitlov(): Promise<void> {
    var stoploopsave = false;
    this.showErrors = true;

    // Validation: Group code required
    if (this.lovmaster.group == '' || this.lovmasterlist == null) {
        this.messageservice.add({...});
        return;
    }

    // Validation: At least 1 item
    if (!this.lovmasterlist || this.lovmasterlist.length === 0) {
        this.messageservice.add({...});
        return;
    }

    // Validate each item
    this.lovmasterlist.forEach((data, index) => {
        // Check required fields
        if (data.value == '' || data.text == '' || data.dispOrder == 0) {
            // Show error
            stoploopsave = true;
        }

        // Set group and keyType
        data.group = this.edit ? this.grupCode : this.lovmaster.group;
        data.keyType = 'U';
        data.description = this.edit ? data.description : this.lovmaster.description;

        // Check duplicate values (case-insensitive)
        const valduplicate = this.lovmasterlist.some(
            (e, j) => j !== index && e.value?.toLowerCase() === data.value?.toLowerCase()
        );
        if (valduplicate) {
            // Show error
            stoploopsave = true;
        }

        // Check duplicate texts
        const textdupli = this.lovmasterlist.some(
            (e, j) => j !== index && e.text?.toLowerCase() === data.text?.toLowerCase()
        );
        if (textdupli) {
            // Show error
            stoploopsave = true;
        }

        // Check duplicate display order
        const dispOrderDupli = this.lovmasterlist.some(
            (e, j) => j !== index && Number(e.dispOrder) === Number(data.dispOrder)
        );
        if (dispOrderDupli) {
            // Show error
            stoploopsave = true;
        }
    });

    // Save if no errors
    if (!stoploopsave) {
        var res = await this.webapiservice.post('Frmwk/saveLov', this.lovmasterlist);
    }

    // Show result
    if (res.status === 'SUCCESS') {
        this.messageservice.add({...});
        this.router.navigate(['/app/lov-master']);
        this.apilovservice.clearLovInLocal();  // Clear LOV cache
    }
}
```
**Purpose**: Validate all data and save to server.

---

#### cancel()
```typescript
async cancel(): Promise<void> {
    this.confrimservice.confirm({
        message: this.translate.transform('APP_DELETE_CANCEL'),
        key: 'LOV_cancel',
        accept: async () => {
            this.router.navigate(['/app/lov-master']);
        }
    });
}
```
**Purpose**: Navigate back with confirmation.

---

### Template (HTML)

**File**: `src/app/apps/lov-master/manage-lov-master/manage-lov-master.component.html`

```html
<div class="card flex flex-col gap-4 w-full">
    <!-- Header -->
    <div class="flex justify-between">
        <p-toast></p-toast>
        <div class="font-semibold text-xl mb-4">
            {{ 'LOV_MASTER.LOV-MASTER' | translate }}
        </div>
        <div class="flex gap-4">
            <p-button label="{{ 'APP_SAVE' | translate }}" icon="pi pi-save" 
                (click)="Submitlov()" />
            <p-button label="{{ 'APP_CANCEL' | translate }}" severity="secondary" 
                icon="pi pi-ban" (onClick)="cancel()" />
        </div>
    </div>

    <!-- Group Code & Description -->
    <div class="formgroup-inline flex items-center gap-2">
        <input
            pInputText
            placeholder="{{ 'LOV_MASTER.LOV_GROUP_CODE' | translate }}"
            [(ngModel)]="lovmaster.group"
            #group="ngModel"
            [ngClass]="{ 'p-invalid': (group.invalid && group.touched) || (showErrors && group.invalid) }"
            class="p-inputtext-lg flex-grow"
        />

        <input
            pInputText
            placeholder="{{ 'LOV_MASTER.LOV_DESCRIPTION' | translate }}"
            [(ngModel)]="lovmaster.description"
            #description="ngModel"
            class="p-inputtext-lg flex-grow"
        />

        <p-button label="{{ 'APP_ADD' | translate }}" icon="pi pi-plus" 
            (click)="addtable()"></p-button>
    </div>

    <!-- Items Table with Inline Editing -->
    <p-table *ngIf="showtable" [value]="lovmasterlist" 
        dataKey="id" [tableStyle]="{ 'min-width': '50rem' }">
        
        <ng-template #header>
            <tr>
                <th style="width: 25%">{{ 'LOV_MASTER.VALUE' | translate }}</th>
                <th style="width: 25%">{{ 'LOV_MASTER.TEXT' | translate }}</th>
                <th style="width: 25%">{{ 'LOV_MASTER.DIS_ORDER' | translate }}</th>
                <th style="width: 25%">{{ 'APP_ACTION' | translate }}</th>
            </tr>
        </ng-template>

        <ng-template #body let-product let-editing="editing">
            <tr [hidden]="product._hidden">
                <!-- Value (Inline Editable) -->
                <td [pEditableColumn]="product.value" pEditableColumnField="value">
                    <p-cellEditor>
                        <ng-template #input>
                            <input pInputText type="text" [(ngModel)]="product.value" 
                                required fluid />
                        </ng-template>
                        <ng-template #output>
                            {{ product.value }}
                        </ng-template>
                    </p-cellEditor>
                </td>

                <!-- Text (Inline Editable) -->
                <td [pEditableColumn]="product.text" pEditableColumnField="text">
                    <p-cellEditor>
                        <ng-template #input>
                            <input pInputText type="text" [(ngModel)]="product.text" 
                                required fluid />
                        </ng-template>
                        <ng-template #output>
                            {{ product.text }}
                        </ng-template>
                    </p-cellEditor>
                </td>

                <!-- Display Order (Inline Editable) -->
                <td [pEditableColumn]="product.dispOrder" pEditableColumnField="dispOrder">
                    <p-cellEditor>
                        <ng-template #input>
                            <input pInputText [(ngModel)]="product.dispOrder" 
                                required fluid />
                        </ng-template>
                        <ng-template #output>
                            {{ product.dispOrder }}
                        </ng-template>
                    </p-cellEditor>
                </td>

                <!-- Actions -->
                <td>
                    <button pButton pRipple icon="pi pi-trash" [rounded]="true" 
                        (click)="deleteitem(product)"></button>
                </td>
            </tr>
        </ng-template>
    </p-table>

    <!-- Confirm Dialogs -->
    <p-confirmDialog key="DeleteLOV" ...></p-confirmDialog>
    <p-confirmDialog key="LOV_cancel" ...></p-confirmDialog>
</div>
```

### Inline Editing Features

```html
<td [pEditableColumn]="product.value" pEditableColumnField="value">
    <p-cellEditor>
        <ng-template #input>
            <input pInputText type="text" [(ngModel)]="product.value" />
        </ng-template>
        <ng-template #output>
            {{ product.value }}
        </ng-template>
    </p-cellEditor>
</td>
```

| Directive | Purpose |
|-----------|---------|
| `pEditableColumn` | Enable inline editing for the cell |
| `pEditableColumnField` | Field name to edit |
| `p-cellEditor` | Container for edit/input and display/output modes |

---

## 6. TRANSLATION KEYS

**File**: `src/assets/i18n/en.json`

```json
"LOV_MASTER": {
    "LOV-MASTER": "LOV Master",
    "MNG_LOV_MASTER": "Manage LOV Master",
    "LOV_GROUP_CODE": "Group Code",
    "KEY_TYPE": "Key Type",
    "VALUE": "Value",
    "TEXT": "Text",
    "DIS_ORDER": "Display Order",
    "LOV_DEL_MSG": "LOV DELETED SUCCESSFULLY",
    "LOV_SUCCESS": "LOV saved successfully",
    "LOV_ERROR": "Failed to create LOV",
    "FILL_GRP_CODE": "Please fill the group code",
    "ADD_ONE_DATA": "Please add at least one detail record",
    "DUPLICATE_VALUE": "Duplicate value found",
    "DUPLICATE_TEXT": "Duplicate text found",
    "DUPLICATE_DIS": "Duplicate display-order number found",
    "SEARCH_LOV": "Search LOV",
    "LOV_DESCRIPTION": "Description"
}
```

### Additional Required Keys

```json
"APP_ADD": "Add",
"APP_SAVE": "Save",
"APP_CANCEL": "Cancel",
"APP_DELETE": "Delete",
"APP_EDIT": "Edit",
"APP_ACTION": "Actions",
"APP_YES": "Yes",
"APP_NO": "No",
"APP_CONFIRMATION": "Confirmation",
"APP_DELETE_CONF": "Are you sure that you want to delete?",
"APP_DELETE_CANCEL": "Are you sure that you want to cancel?"
```

---

## 7. VALIDATION RULES

### Manage Component Validations

| Rule | Error Message | Key |
|------|--------------|-----|
| Group Code required | "Please fill the group code" | `LOV_MASTER.FILL_GRP_CODE` |
| At least 1 item required | "Please add at least one detail record" | `LOV_MASTER.ADD_ONE_DATA` |
| Value required | "Value is required" | `EMPTY_VALUE_MSG` |
| Text required | "Text is required" | `EMPTY_VALUE_MSG` |
| Display Order required | "Display Order is required" | `EMPTY_VALUE_MSG` |
| No duplicate Values | "Duplicate value found" | `LOV_MASTER.DUPLICATE_VALUE` |
| No duplicate Texts | "Duplicate text found" | `LOV_MASTER.DUPLICATE_TEXT` |
| No duplicate Display Order | "Duplicate display-order number found" | `LOV_MASTER.DUPLICATE_DIS` |

### Validation Logic

```typescript
// Check for duplicate values (case-insensitive)
const valduplicate = this.lovmasterlist.some(
    (element, jindex) => 
        jindex !== index && 
        element.value?.toLowerCase() === data.value?.toLowerCase()
);

// Check for duplicate texts (case-insensitive)
const textdupli = this.lovmasterlist.some(
    (e, j) => j !== index && e.text?.toLowerCase() === data.text?.toLowerCase()
);

// Check for duplicate display orders
const dispOrderDupli = this.lovmasterlist.some(
    (e, j) => j !== index && Number(e.dispOrder) === Number(data.dispOrder)
);
```

---

## 8. SCREEN FLOW

```
┌─────────────────────────────────────────────────────────────────┐
│                        LOV MASTER LIST                          │
│  ┌──────────────┬────────────────────────┬─────────────────┐   │
│  │ Group Code ▼  │ Description ▼        │ Actions         │   │
│  ├──────────────┼────────────────────────┼─────────────────┤   │
│  │ ► VISASTATUS │ Visa Status Types      │ [⋮]            │   │
│  │ ► OCCUPATION │ Occupation Types       │ [⋮]            │   │
│  │ ► ROC_LOC    │ ROC Locations          │ [⋮]            │   │
│  └──────────────┴────────────────────────┴─────────────────┘   │
│                                                                  │
│  Click [+] to ADD  |  Click [⋮] to EDIT/DELETE                  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│              MANAGE LOV MASTER (CREATE MODE)                    │
│                                                                  │
│  [Group Code Input          ] [Description Input    ] [+ ADD]   │
│                                                                  │
│  ┌───────────┬─────────────────┬────────────┬──────────────┐   │
│  │ Value ▼   │ Text ▼          │ Dis Order  │ Actions      │   │
│  ├───────────┼─────────────────┼────────────┼──────────────┤   │
│  │ [B_VIS  ] │ [Business Visa ] │ [1       ] │ [🗑️]       │   │
│  │ [T_VIS  ] │ [Tourist Visa  ] │ [2       ] │ [🗑️]       │   │
│  └───────────┴─────────────────┴────────────┴──────────────┘   │
│                                                                  │
│                    [SAVE]  [CANCEL]                              │
└─────────────────────────────────────────────────────────────────┘
```

---

## 9. EXAMPLE DATA

### Sample LOV Groups

```json
[
    {
        "group": "VISASTATUS",
        "text": "Business Visa",
        "value": "B_VIS",
        "active": "Y",
        "dispOrder": 1,
        "keyType": "U"
    },
    {
        "group": "VISASTATUS",
        "text": "Tourist Visa",
        "value": "T_VIS",
        "active": "Y",
        "dispOrder": 2,
        "keyType": "U"
    },
    {
        "group": "OCCUPATIONTYPES",
        "text": "Business",
        "value": "BUS",
        "active": "Y",
        "dispOrder": 1,
        "keyType": "U"
    },
    {
        "group": "OCCUPATIONTYPES",
        "text": "Service",
        "value": "SER",
        "active": "Y",
        "dispOrder": 2,
        "keyType": "U"
    }
]
```

### Commonly Used LOV Groups

| Group Code | Description | Example Values |
|------------|-------------|----------------|
| `VISASTATUS` | Visa Status Types | B_VIS, T_VIS, OCI, PIO |
| `OCCUPATIONTYPES` | Occupation Types | BUS, SER, STU, RET |
| `OCCUPATIONAREAS` | Areas of Occupation | IT, FIN, MED, EDU |
| `ROCLOCATIONS` | ROC Office Locations | Mumbai, Delhi, Chennai |
| `DOCUPLOADLIST` | Document Types | PAN, AADHAR, PASSPORT |
| `NATIONAL` | Countries | IND, USA, UK |
| `BUSINESSCATEGORY` | Business Categories | TRADING, IT, MANUFACTURING |
| `APPLICATION_STATUS` | Application Status | SUBMITTED, APPROVED, REJECTED |
| `CARD_TYPE` | Card Types | CREDIT, DEBIT |
| `COUNTRY_CODE` | Country Dial Codes | IND +91, US +1 |

---

## 10. BACKEND LOGIC

### SaveLOVMaster API Logic

```csharp
public AppResponse<string> SaveLOVMaster(List<LOVMaster> lovMasterList)
{
    var appResponse = new AppResponse<string>();
    var lov = lovMasterList.FirstOrDefault();
    var lovID = lovMasterList.Select(a => a.Id).ToList();

    // Check for duplicates only if incoming is Active = Y
    if (lov.Active == "Y")
    {
        var duplicatelovMaster = _repository.GetQuery<LOVMaster>()
            .Where(e => !lovID.Contains(e.Id) && e.Group == lov.Group && e.Active == "Y")
            .ToList();

        if (duplicatelovMaster != null && duplicatelovMaster.Count > 0)
        {
            appResponse.Message = "Group code already exists";
            appResponse.Status = "FAILED";
            return appResponse;
        }
    }

    // If client sent Active = N → deactivate all in same group
    if (lov.Active == "N")
    {
        var lovsInSameGroup = _repository.GetQuery<LOVMaster>()
            .Where(a => a.Group == lov.Group && a.Active == "Y")
            .ToList();

        lovsInSameGroup.ForEach(existing =>
        {
            existing.Active = "N";
            UpdateLOVMaster(existing);
        });

        appResponse.Status = "DATASAVESUCSS";
    }
    else
    {
        // Otherwise just save as normal
        lovMasterList.ForEach(lovMaster =>
        {
            if (lovMaster.Id != Guid.Empty)
                item = UpdateLOVMaster(lovMaster);
            else
                item = CreateLOVMaster(lovMaster);
        });

        appResponse.Status = "SUCCESS";
    }

    // Clear LOV cache
    _memoryCache.Remove("LOV_LIST");
    return appResponse;
}
```

### Key Backend Rules

1. **Active = 'Y'**: Check for existing active records in the same group
2. **Active = 'N'**: Soft delete - set all items in group to inactive
3. **Cache Management**: Clear `LOV_LIST` cache after save
4. **Transaction**: All items in a group saved together

---

## APPENDIX: FILE LOCATIONS

| File | Path |
|------|------|
| List Component TS | `src/app/apps/lov-master/lov-master.component.ts` |
| List Component HTML | `src/app/apps/lov-master/lov-master.component.html` |
| List Component SCSS | `src/app/apps/lov-master/lov-master.component.scss` |
| Manage Component TS | `src/app/apps/lov-master/manage-lov-master/manage-lov-master.component.ts` |
| Manage Component HTML | `src/app/apps/lov-master/manage-lov-master/manage-lov-master.component.html` |
| Manage Component SCSS | `src/app/apps/lov-master/manage-lov-master/manage-lov-master.component.scss` |
| LOV Model | `src/app/app-services/app-model.ts` |
| Translation File | `src/assets/i18n/en.json` |

---

## APPENDIX: PRIMENG MODULES USED

| Module | Purpose |
|--------|---------|
| `TableModule` | Data table with inline editing |
| `ButtonModule` | Action buttons |
| `InputTextModule` | Text inputs |
| `ToastModule` | Success/Error notifications |
| `ConfirmDialogModule` | Delete/Cancel confirmations |
| `TranslateModule` | i18n support |
| `FormsModule` | ngModel binding |
| `ToolbarModule` | Header toolbar |
| `FluidModule` | Fluid layout |
| `ContextMenuModule` | Right-click context menu |
| `IconFieldModule` | Search icon field |
| `InputIconModule` | Search icon |
| `RippleModule` | Button ripple effect |

---

**Document Version**: 1.0  
**Last Updated**: April 2026
