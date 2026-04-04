# LOV Service Data Flow Documentation

## 1. Data Model - LOVMaster

| Property | Column | Type | Description |
|----------|--------|------|-------------|
| Id | id | GUID | Primary key (auto-generated UUID) |
| Group | key_group | string | Group code |
| Text | key_text | string | Display text |
| Value | key_value | string | Value |
| KeyType | key_type | string | Type (e.g., "U" for User-defined) |
| DispOrder | disp_order | int | Display order |
| Active | active | char(1) | Y/N flag |
| CreatedBy | created_by | string | Creator |
| ModifiedBy | modified_by | string | Modifier |
| CreatedDate | created_date | timestamp | Creation date |
| ModifiedDate | modified_date | timestamp | Modification date |

**Table:** `lov_master`

---

## 2. API Endpoints & Response Structure

| Endpoint | Method | Request Body | Response |
|----------|--------|--------------|----------|
| `/api/frmwk/saveLov` | POST | `List<LOVMaster>` | `AppResponse<string>` |
| `/api/frmwk/fetchLovs` | POST | `LOVMaster` | `AppResponse<List<LOVMaster>>` |
| `/api/frmwk/fetchLovGroup` | GET | - | `AppResponse<List<string>>` |
| `/api/frmwk/fetchLovGroupByCode/{groupCode}` | GET | path param | `AppResponse<List<LOVMaster>>` |
| `/api/frmwk/fetchLovByID/{id}` | GET | path param | `AppResponse<LOVMaster>` |

### Response Format (AppResponse<T>)

```json
{
  "status": "SUCCESS|FAILED",
  "message": "Custom message string",
  "result": <T>
}
```

---

## 3. Service Flow

### 3.1 FetchLOVGroups()

**Purpose:** Get all distinct group codes from LOVMaster

```
Input: None
Process:
  1. SELECT DISTINCT key_group 
  FROM lov_master 
  WHERE active = 'Y' AND key_type = 'U'
  ORDER BY key_group
Output: List<string>
```

**API Response Example:**
```json
{
  "status": "SUCCESS",
  "message": null,
  "result": ["COUNTRY", "STATE", "CITY", "CURRENCY"]
}
```

---

### 3.2 FetchLovByGroup(groupCode)

**Purpose:** Get all LOV values for a specific group code

```
Input: groupCode (string)
Process:
  1. SELECT * FROM lov_master
  WHERE key_group = :groupCode AND active = 'Y'
  ORDER BY disp_order
Output: List<LOVMaster>
```

**API Response Example:**
```json
{
  "status": "SUCCESS",
  "message": null,
  "result": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "group": "COUNTRY",
      "text": "India",
      "value": "IN",
      "keyType": "U",
      "dispOrder": 1,
      "active": "Y"
    },
    {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "group": "COUNTRY",
      "text": "United States",
      "value": "US",
      "keyType": "U",
      "dispOrder": 2,
      "active": "Y"
    }
  ]
}
```

---

### 3.3 SaveLOVMaster(lovMasterList)

**Purpose:** Create or update LOV records

```
Input: List<LOVMaster>
Process:
  1. Get first record from list → lov
  2. Get all IDs being saved → saveIdList
  
  3. Check for duplicate group:
     SELECT * FROM lov_master
     WHERE key_group = lov.Group 
     AND active = 'Y' 
     AND id NOT IN (saveIdList)
     
  4. IF duplicates found:
     Return { Status: "FAILED", Message: "Group code already exists" }
     
  5. IF lov.Active == 'N' (Deactivate group):
     UPDATE lov_master SET active = 'N'
     WHERE key_group = lov.Group AND active = 'Y'
     
  6. ELSE (Active == 'Y'):
     FOR EACH item in lovMasterList:
       - IF Id != empty: UPDATE existing record
       - IF Id == empty: INSERT new record
     Clear cache "LOV_LIST"
     
  7. Return { Status: "SUCCESS", Message: null }
Output: AppResponse<string>
```

**API Request Example:**
```json
POST /api/frmwk/saveLov
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "group": "COUNTRY",
    "text": "India",
    "value": "IN",
    "keyType": "U",
    "dispOrder": 1,
    "active": "Y"
  }
]
```

**API Response Example (Success):**
```json
{
  "status": "SUCCESS",
  "message": null,
  "result": null
}
```

**API Response Example (Duplicate):**
```json
{
  "status": "FAILED",
  "message": "Group code already exists",
  "result": null
}
```

---

### 3.4 FetchLovs(lOVMaster)

**Purpose:** Get all active LOV records

```
Input: LOVMaster (filter object - currently not used for filtering)
Process:
  1. SELECT * FROM lov_master
  WHERE active = 'Y'
  ORDER BY modified_date DESC
Output: List<LOVMaster>
```

---

### 3.5 FetchLovMasterById(id)

**Purpose:** Get a specific LOV record by ID

```
Input: id (GUID)
Process:
  1. SELECT * FROM lov_master
  WHERE id = :id
Output: LOVMaster
```

---

## 4. Custom Messages Reference

| Scenario | Message | Status |
|----------|---------|--------|
| Duplicate group code | "Group code already exists" | FAILED |
| No changes made | "No Changes" | FAILED |
| Save successful | "Data Saved Successfully" | SUCCESS |
| Invalid data | "Invalid data" | FAILED |
| Role code/name exists | "Role code or Role name already Exists" | FAILED |
| Incorrect credentials | "Incorrect User name or Password" | FAILED |

---

## 5. Cache Management

- **Cache Key:** `LOV_LIST`
- **Cleared on:** SaveLOVMaster() successful execution
- **Purpose:** Store cached LOV list for performance optimization
