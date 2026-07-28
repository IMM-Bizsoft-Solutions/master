# Role-Based Authentication (RBAC) Implementation Guideline

## Project Architecture

Existing tables:

```
user_master
user_role
user_rolemap
app_module
app_features
app_feature_rolemap
```

Purpose:

* user_master : User information.
* user_role : Role definitions.
* user_rolemap : Assign roles to users.
* app_module : ERP modules.
* app_features : Individual screens.
* app_feature_rolemap : Screen permissions for each role.

No additional RBAC tables are required.

---

# Permission Model

Current interpretation:

```
active       = View Permission
allow_write  = Add/Edit Permission
allow_delete = Delete Permission
```

Example:

User Master

View : Y

Write : Y

Delete : N

Meaning:

* User can open the screen.
* User can create and edit records.
* User cannot delete records.

---

# Login Flow

User enters credentials.

```
Login

↓

Validate User

↓

Generate JWT

↓

Load User Role

↓

Load Permissions

↓

Return Login Response
```

JWT should contain only identity information.

Example:

```
user_id

username

org_id

expiry
```

Role permissions should not be permanently stored inside JWT.

---

# Permission Loading

Backend loads:

```
user_master

↓

user_rolemap

↓

user_role

↓

app_feature_rolemap

↓

app_features

↓

app_module
```

Build a permission tree.

Example:

Master

```
User Master

    View

    Write

    Delete

User Role

    View

    Write

    Delete
```

Accounts

```
Ledger

Voucher
```

Sales

```
Sales Invoice
```

---

# Login API Response

Example:

{
"token": "...",

```
"user": {
    "id": "...",
    "name": "Siva"
},

"permissions": [

    {
        "module":"Master",

        "module_order":1,

        "feature":"User Master",

        "feature_url":"/master/user",

        "view":true,

        "write":true,

        "delete":false
    },

    {
        "module":"Accounts",

        "feature":"Ledger",

        "view":true,

        "write":false,

        "delete":false
    }

]
```

}

This permission list becomes the single source of truth.

---

# Angular Implementation

After login:

Store:

* JWT
* User details
* Permission list

Create AuthService.

AuthService responsibilities:

* Current user.
* Current permissions.
* Menu generation.
* Permission checking.

---

# Dynamic Menu

Do not hardcode ERP menus.

Generate menu from permissions.

If View = false

Do not show screen.

Example:

Master

```
User Master
```

Accounts

```
Ledger
```

Hidden:

User Role

Inventory

Purchase

---

# Route Guard

Every protected route checks permission.

Example:

/master/user

Check:

View Permission

Allowed:

Open page.

Not Allowed:

Access Denied.

---

# Screen Buttons

Example:

User Master

View = true

Write = true

Delete = false

UI:

Show:

Add

Edit

Hide:

Delete

Example:

* Add

Edit

(Delete Hidden)

---

# Backend Validation

Frontend permission checks improve user experience.

Backend permission checks provide security.

Every protected API validates permissions.

Example:

POST /user

Need:

Write Permission

DELETE /user

Need:

Delete Permission

If permission not available:

Return:

403 Forbidden

---

# Standard Request Flow

User Action

↓

Angular Permission Check

↓

API Request

↓

JWT Validation

↓

Load User Permission

↓

Validate Feature Permission

↓

Allow or Reject

---

# Manual URL Access

User enters:

/master/user-role

Angular checks:

View Permission

If denied:

Redirect to:

Access Denied

Backend also validates API access.

---

# Development Standard

New Screen Creation

Step 1

Insert Module.

Step 2

Insert Feature.

Step 3

Assign Feature to Roles.

No Angular code changes required.

Menu automatically generated.

Permissions automatically applied.

---

# Project Standard

JWT:

Identity only.

Permissions:

Loaded after login.

Menus:

Dynamic.

Routes:

Protected.

Buttons:

Permission based.

Backend APIs:

Permission validated.

Database:

Single source of truth.

No hardcoded Admin or Manager logic.

Future roles can be added without changing application code.
