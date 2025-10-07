# Tenant Management API Contracts

**Base URL**: `/api/tenants`  
**Authentication**: Session-based (SuperAdmin required)  
**Content-Type**: `application/json`

## GET /api/tenants
**Purpose**: List all tenants (SuperAdmin only)

### Request
```typescript
interface TenantsQuery {
  page?: number;          // Page number, default 1
  limit?: number;         // Items per page, default 20, max 100
  status?: 'active' | 'suspended' | 'deleted';
  search?: string;        // Search by name or slug
}
```

### Response Success (200)
```typescript
interface TenantsResponse {
  tenants: Array<{
    id: string;
    name: string;
    slug: string;
    status: 'active' | 'suspended' | 'deleted';
    service_scopes: string[];
    user_count: number;     // Count of active users
    api_key_count: number;  // Count of active API keys
    created_at: string;
    updated_at: string;
  }>;
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}
```

## POST /api/tenants
**Purpose**: Create new tenant (SuperAdmin only)

### Request
```typescript
interface CreateTenantRequest {
  name: string;           // Required, 1-100 characters
  slug: string;           // Required, unique, URL-safe
  service_scopes: string[]; // Array of available services
  settings?: {            // Optional tenant configuration
    [key: string]: any;
  };
}
```

### Response Success (201)
```typescript
interface CreateTenantResponse {
  tenant: {
    id: string;
    name: string;
    slug: string;
    status: 'active';
    service_scopes: string[];
    settings: object;
    created_at: string;
    updated_at: string;
    created_by: string;   // SuperAdmin user ID
  };
}
```

### Response Error (400)
```typescript
interface TenantError {
  error: 'SLUG_EXISTS' | 'INVALID_SCOPES' | 'VALIDATION_ERROR';
  message: string;
  details?: {
    field: string;
    issue: string;
  }[];
}
```

## GET /api/tenants/:id
**Purpose**: Get specific tenant details (SuperAdmin only)

### Response Success (200)
```typescript
interface TenantDetailsResponse {
  tenant: {
    id: string;
    name: string;
    slug: string;
    status: 'active' | 'suspended' | 'deleted';
    service_scopes: string[];
    settings: object;
    created_at: string;
    updated_at: string;
    created_by: string;
    stats: {
      total_users: number;
      active_users: number;
      total_api_keys: number;
      active_api_keys: number;
      nda_documents: number;
    };
  };
}
```

## PUT /api/tenants/:id
**Purpose**: Update tenant information (SuperAdmin only)

### Request
```typescript
interface UpdateTenantRequest {
  name?: string;          // 1-100 characters
  service_scopes?: string[]; // Update available services
  status?: 'active' | 'suspended'; // Cannot directly delete
  settings?: {
    [key: string]: any;
  };
}
```

### Response Success (200)
```typescript
interface UpdateTenantResponse {
  tenant: {
    id: string;
    name: string;
    slug: string;         // Cannot be updated after creation
    status: string;
    service_scopes: string[];
    settings: object;
    updated_at: string;   // Updated timestamp
  };
  message: "Tenant updated successfully";
}
```

## DELETE /api/tenants/:id
**Purpose**: Soft delete tenant (SuperAdmin only)

### Request
```typescript
interface DeleteTenantRequest {
  confirm: boolean;       // Must be true
  transfer_data?: {       // Optional data migration
    target_tenant_id: string;
    include_users: boolean;
    include_api_keys: boolean;
  };
}
```

### Response Success (200)
```typescript
interface DeleteTenantResponse {
  message: "Tenant scheduled for deletion";
  deletion_scheduled_at: string;
  recovery_until: string; // 90 days from deletion
  affected_users: number;
  affected_api_keys: number;
}
```

### Response Error (409)
```typescript
interface DeleteConflictError {
  error: 'HAS_ACTIVE_USERS' | 'HAS_ACTIVE_API_KEYS';
  message: string;
  details: {
    active_users: number;
    active_api_keys: number;
    suggested_action: string;
  };
}
```

## POST /api/tenants/:id/restore
**Purpose**: Restore soft-deleted tenant (SuperAdmin only)

### Response Success (200)
```typescript
interface RestoreTenantResponse {
  tenant: {
    id: string;
    name: string;
    slug: string;
    status: 'active';     // Restored to active
    restored_at: string;
  };
  message: "Tenant restored successfully";
}
```

## Security Requirements
- All endpoints require SuperAdmin role
- Tenant slugs are validated for URL safety
- Service scopes are validated against allowed values
- Audit logging for all tenant operations
- Rate limiting: 100 requests per hour per user
- Soft delete with 90-day recovery window
- Data transfer validation for tenant deletion