# API Key Management API Contracts

**Base URL**: `/api/api-keys`  
**Authentication**: Session-based (User role or higher)  
**Content-Type**: `application/json`

## GET /api/api-keys
**Purpose**: List user's API keys (scoped to current tenant)

### Request
```typescript
interface ApiKeysQuery {
  status?: 'active' | 'revoked' | 'expired';
  page?: number;          // Default 1
  limit?: number;         // Default 20, max 50
}
```

### Response Success (200)
```typescript
interface ApiKeysResponse {
  api_keys: Array<{
    id: string;
    name: string;
    key_preview: string;    // First 8 and last 4 chars: "ak_12345...abcd"
    scopes: string[];
    status: 'active' | 'revoked' | 'expired';
    last_used: string | null;
    usage_count: number;
    expires_at: string;
    created_at: string;
  }>;
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
}
```

## POST /api/api-keys
**Purpose**: Create new API key (requires NDA acceptance)

### Request
```typescript
interface CreateApiKeyRequest {
  name: string;           // Required, 1-100 characters, unique per user
  scopes: string[];       // Required, subset of user's permitted scopes
  expires_in_days?: number; // Optional, default 365, max 730
}
```

### Response Success (201)
```typescript
interface CreateApiKeyResponse {
  api_key: {
    id: string;
    name: string;
    key: string;          // Full key - only shown once!
    key_preview: string;
    scopes: string[];
    status: 'active';
    expires_at: string;
    created_at: string;
  };
  message: "API key created successfully. Save this key securely - it won't be shown again.";
}
```

### Response Error (403)
```typescript
interface ApiKeyCreationError {
  error: 'NDA_NOT_ACCEPTED' | 'SCOPE_NOT_PERMITTED' | 'QUOTA_EXCEEDED';
  message: string;
  details?: {
    nda_required: boolean;
    current_nda_version?: number;
    max_keys_per_user: number;
    current_key_count: number;
    invalid_scopes?: string[];
  };
}
```

## GET /api/api-keys/:id
**Purpose**: Get specific API key details (owned by current user)

### Response Success (200)
```typescript
interface ApiKeyDetailsResponse {
  api_key: {
    id: string;
    name: string;
    key_preview: string;
    scopes: string[];
    status: 'active' | 'revoked' | 'expired';
    last_used: string | null;
    usage_count: number;
    expires_at: string;
    created_at: string;
    usage_stats: {
      last_30_days: number;
      this_month: number;
      total_requests: number;
    };
  };
}
```

## PUT /api/api-keys/:id
**Purpose**: Update API key (name and scopes only)

### Request
```typescript
interface UpdateApiKeyRequest {
  name?: string;          // 1-100 characters, unique per user
  scopes?: string[];      // Must be subset of permitted scopes
}
```

### Response Success (200)
```typescript
interface UpdateApiKeyResponse {
  api_key: {
    id: string;
    name: string;
    key_preview: string;
    scopes: string[];
    updated_at: string;
  };
  message: "API key updated successfully";
}
```

## DELETE /api/api-keys/:id
**Purpose**: Revoke API key (soft delete)

### Response Success (200)
```typescript
interface RevokeApiKeyResponse {
  message: "API key revoked successfully";
  revoked_at: string;
}
```

## POST /api/api-keys/:id/regenerate
**Purpose**: Generate new key value (invalidates old key)

### Request
```typescript
interface RegenerateKeyRequest {
  confirm: boolean;       // Must be true
}
```

### Response Success (200)
```typescript
interface RegenerateKeyResponse {
  api_key: {
    id: string;
    name: string;
    key: string;          // New key value - only shown once!
    key_preview: string;
    regenerated_at: string;
  };
  message: "API key regenerated successfully. Update your applications with the new key.";
}
```

## GET /api/api-keys/validate/:key
**Purpose**: Validate API key and return associated permissions (internal use)

### Response Success (200)
```typescript
interface ValidateKeyResponse {
  valid: boolean;
  user: {
    id: string;
    email: string;
    organization_id: string;
  };
  scopes: string[];
  rate_limit: {
    requests_per_hour: number;
    requests_remaining: number;
    reset_at: string;
  };
}
```

### Response Error (401)
```typescript
interface InvalidKeyError {
  valid: false;
  error: 'KEY_NOT_FOUND' | 'KEY_REVOKED' | 'KEY_EXPIRED' | 'RATE_LIMITED';
  message: string;
}
```

## Security Requirements
- API keys are generated using cryptographically secure random values
- Keys are hashed before storage (never stored in plain text)
- Rate limiting per key: 1000 requests per hour (configurable)
- All key operations are logged for audit
- Keys automatically expire after specified duration
- Users limited to 10 active keys maximum
- Key validation includes tenant scope verification
- Failed validation attempts are monitored for abuse