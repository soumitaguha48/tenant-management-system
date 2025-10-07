# NDA Document Management API Contracts

**Base URL**: `/api/nda`  
**Authentication**: Session-based (Admin role or higher for upload, User role for acceptance)  
**Content-Type**: `multipart/form-data` for uploads, `application/json` for other operations

## GET /api/nda/documents
**Purpose**: List NDA documents for current tenant

### Request
```typescript
interface NdaDocumentsQuery {
  status?: 'active' | 'archived';
  version?: number;       // Filter by version
}
```

### Response Success (200)
```typescript
interface NdaDocumentsResponse {
  documents: Array<{
    id: string;
    title: string;
    version: number;
    status: 'active' | 'archived';
    file_name: string;
    file_size: number;
    mime_type: string;
    uploaded_by: {
      id: string;
      name: string;
      email: string;
    };
    created_at: string;
    acceptance_required: boolean; // True if user hasn't accepted latest version
  }>;
  current_version?: number;       // Latest active version
}
```

## POST /api/nda/documents
**Purpose**: Upload new NDA document (Admin/SuperAdmin only)

### Request
```typescript
// Multipart form data
interface UploadNdaRequest {
  title: string;          // Required, document title
  file: File;            // Required, PDF file only
  replace_current?: boolean; // Archive current active document
}
```

### Response Success (201)
```typescript
interface UploadNdaResponse {
  document: {
    id: string;
    title: string;
    version: number;        // Auto-incremented
    status: 'active';
    file_name: string;
    file_size: number;
    mime_type: string;
    checksum: string;      // File integrity hash
    uploaded_by: string;   // User ID
    created_at: string;
  };
  message: "NDA document uploaded successfully";
  users_requiring_acceptance: number; // Users who need to re-accept
}
```

### Response Error (400)
```typescript
interface UploadNdaError {
  error: 'INVALID_FILE_TYPE' | 'FILE_TOO_LARGE' | 'MALWARE_DETECTED' | 'VALIDATION_ERROR';
  message: string;
  details?: {
    allowed_types: string[];
    max_file_size: number;
    current_file_size?: number;
  };
}
```

## GET /api/nda/documents/:id
**Purpose**: Get NDA document details and download link

### Response Success (200)
```typescript
interface NdaDocumentDetailsResponse {
  document: {
    id: string;
    title: string;
    version: number;
    status: string;
    file_name: string;
    file_size: number;
    mime_type: string;
    created_at: string;
    uploaded_by: {
      id: string;
      name: string;
      email: string;
    };
  };
  download_url: string;    // Signed URL for secure download
  expires_at: string;      // Download link expiration
}
```

## GET /api/nda/documents/:id/download
**Purpose**: Download NDA document file (authenticated access)

### Response Success (200)
```typescript
// File download response
// Content-Type: application/pdf (or appropriate mime type)
// Content-Disposition: attachment; filename="nda-v2.pdf"
// File content as binary stream
```

## PUT /api/nda/documents/:id
**Purpose**: Update NDA document metadata (Admin/SuperAdmin only)

### Request
```typescript
interface UpdateNdaDocumentRequest {
  title?: string;         // Update document title
  status?: 'active' | 'archived'; // Change document status
}
```

### Response Success (200)
```typescript
interface UpdateNdaDocumentResponse {
  document: {
    id: string;
    title: string;
    version: number;
    status: string;
    updated_at: string;
  };
  message: "NDA document updated successfully";
}
```

## DELETE /api/nda/documents/:id
**Purpose**: Archive NDA document (Admin/SuperAdmin only)

### Response Success (200)
```typescript
interface ArchiveNdaDocumentResponse {
  message: "NDA document archived successfully";
  archived_at: string;
  affected_users: number; // Users who had accepted this version
}
```

## GET /api/nda/acceptance-status
**Purpose**: Check current user's NDA acceptance status

### Response Success (200)
```typescript
interface NdaAcceptanceStatusResponse {
  requires_acceptance: boolean;
  current_document: {
    id: string;
    title: string;
    version: number;
    file_size: number;
    created_at: string;
  } | null;
  user_acceptance: {
    accepted: boolean;
    accepted_at: string | null;
    accepted_version: number | null;
  };
  can_create_api_keys: boolean;
}
```

## POST /api/nda/accept/:document_id
**Purpose**: Accept specific NDA document version

### Request
```typescript
interface AcceptNdaRequest {
  signature_data?: {      // Optional digital signature metadata
    method: 'click' | 'typed' | 'drawn';
    timestamp: string;
    device_info: object;
  };
}
```

### Response Success (200)
```typescript
interface AcceptNdaResponse {
  acceptance: {
    id: string;
    document_id: string;
    document_version: number;
    accepted_at: string;
    ip_address: string;
    user_agent: string;
  };
  message: "NDA accepted successfully";
  api_key_creation_enabled: boolean;
}
```

### Response Error (409)
```typescript
interface AcceptanceError {
  error: 'ALREADY_ACCEPTED' | 'DOCUMENT_ARCHIVED' | 'DOCUMENT_NOT_FOUND';
  message: string;
  current_acceptance?: {
    accepted_at: string;
    version: number;
  };
}
```

## GET /api/nda/acceptances
**Purpose**: List user's NDA acceptance history

### Response Success (200)
```typescript
interface NdaAcceptancesResponse {
  acceptances: Array<{
    id: string;
    document: {
      id: string;
      title: string;
      version: number;
    };
    accepted_at: string;
    ip_address: string;     // Partially masked for privacy
  }>;
}
```

## Security Requirements
- File uploads limited to PDF format only
- Maximum file size: 10MB per document
- Virus scanning on all uploaded files
- Files stored with encryption at rest
- Access logging for all document downloads
- IP address and user agent tracking for legal compliance
- Secure signed URLs for document downloads (1-hour expiration)
- Rate limiting: 5 uploads per hour per user
- Document integrity verification via checksums