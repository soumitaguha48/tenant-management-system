# Authentication API Contracts

**Base URL**: `/api/auth`  
**Authentication**: Session-based via better-auth  
**Content-Type**: `application/json`

## POST /api/auth/sign-in
**Purpose**: User login with email/password

### Request
```typescript
interface SignInRequest {
  email: string;           // Valid email format, required
  password: string;        // Minimum 8 characters, required
  remember?: boolean;      // Extended session duration, optional
}
```

### Response Success (200)
```typescript
interface SignInResponse {
  user: {
    id: string;
    email: string;
    name: string;
    role: 'superadmin' | 'admin' | 'user';
    organization?: {
      id: string;
      name: string;
      slug: string;
    };
    avatar_url?: string;
  };
  session: {
    expires_at: string;    // ISO timestamp
  };
}
```

### Response Error (401)
```typescript
interface AuthError {
  error: 'INVALID_CREDENTIALS' | 'ACCOUNT_SUSPENDED' | 'EMAIL_NOT_VERIFIED';
  message: string;
}
```

## POST /api/auth/sign-up
**Purpose**: New user registration (Admin/SuperAdmin only)

### Request
```typescript
interface SignUpRequest {
  email: string;           // Valid email, required
  name: string;           // Display name, required
  password: string;       // Minimum 8 chars, required
  role: 'admin' | 'user'; // Cannot create superadmin
  organization_id?: string; // Required for admin/user roles
}
```

### Response Success (201)
```typescript
interface SignUpResponse {
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
    email_verified: boolean;
    created_at: string;
  };
  message: "Verification email sent";
}
```

## POST /api/auth/sign-out
**Purpose**: User logout and session termination

### Request
```typescript
// No body required - session-based auth
{}
```

### Response Success (200)
```typescript
interface SignOutResponse {
  message: "Signed out successfully";
}
```

## GET /api/auth/session
**Purpose**: Get current user session information

### Response Success (200)
```typescript
interface SessionResponse {
  user: {
    id: string;
    email: string;
    name: string;
    role: 'superadmin' | 'admin' | 'user';
    organization?: {
      id: string;
      name: string;
      slug: string;
    };
    avatar_url?: string;
    permissions: string[];  // Computed permissions array
  };
  session: {
    expires_at: string;
    created_at: string;
  };
}
```

### Response Error (401)
```typescript
interface SessionError {
  error: 'NO_SESSION' | 'SESSION_EXPIRED';
  message: string;
}
```

## Security Requirements
- All endpoints use HTTPS in production
- Rate limiting: 5 requests per minute for sign-in
- CSRF protection via better-auth
- Session cookies are httpOnly and secure
- Failed login attempts are logged for monitoring
- Passwords are hashed with bcrypt (handled by better-auth)