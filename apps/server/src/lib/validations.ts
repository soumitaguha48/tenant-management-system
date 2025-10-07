import { z } from "zod";

// Common validation patterns
export const emailSchema = z
  .string()
  .email("Invalid email format")
  .min(1, "Email is required")
  .max(320, "Email is too long");

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password is too long")
  .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, "Password must contain at least one lowercase letter, one uppercase letter, and one number");

export const nameSchema = z
  .string()
  .min(1, "Name is required")
  .max(100, "Name is too long")
  .regex(/^[a-zA-Z\s'-]+$/, "Name can only contain letters, spaces, apostrophes, and hyphens");

export const slugSchema = z
  .string()
  .min(1, "Slug is required")
  .max(50, "Slug is too long")
  .regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens")
  .refine((val) => !val.startsWith("-") && !val.endsWith("-"), "Slug cannot start or end with a hyphen");

export const uuidSchema = z
  .string()
  .uuid("Invalid UUID format");

// Organization role validation
export const organizationRoleSchema = z.enum(["super_admin", "admin", "user"], {
  message: "Invalid role. Must be super_admin, admin, or user",
});

// Auth schemas
export const signUpSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required"),
});

export const resetPasswordSchema = z.object({
  email: emailSchema,
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: passwordSchema,
  confirmNewPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmNewPassword, {
  message: "New passwords don't match",
  path: ["confirmNewPassword"],
});

// Organization schemas
export const createOrganizationSchema = z.object({
  name: z
    .string()
    .min(1, "Organization name is required")
    .max(100, "Organization name is too long")
    .regex(/^[a-zA-Z0-9\s\-_.]+$/, "Organization name contains invalid characters"),
  slug: slugSchema,
  description: z
    .string()
    .max(500, "Description is too long")
    .optional(),
});

export const updateOrganizationSchema = z.object({
  name: z
    .string()
    .min(1, "Organization name is required")
    .max(100, "Organization name is too long")
    .regex(/^[a-zA-Z0-9\s\-_.]+$/, "Organization name contains invalid characters")
    .optional(),
  description: z
    .string()
    .max(500, "Description is too long")
    .optional(),
});

export const inviteMemberSchema = z.object({
  email: emailSchema,
  role: organizationRoleSchema,
});

export const updateMemberRoleSchema = z.object({
  memberId: uuidSchema,
  role: organizationRoleSchema,
});

// API Key schemas
export const createApiKeySchema = z.object({
  name: z
    .string()
    .min(1, "API key name is required")
    .max(100, "API key name is too long")
    .regex(/^[a-zA-Z0-9\s\-_.]+$/, "API key name contains invalid characters"),
  description: z
    .string()
    .max(500, "Description is too long")
    .optional(),
  expiresAt: z
    .string()
    .datetime({ message: "Invalid datetime format" })
    .optional()
    .refine((date) => !date || new Date(date) > new Date(), "Expiration date must be in the future"),
});

export const updateApiKeySchema = z.object({
  name: z
    .string()
    .min(1, "API key name is required")
    .max(100, "API key name is too long")
    .regex(/^[a-zA-Z0-9\s\-_.]+$/, "API key name contains invalid characters")
    .optional(),
  description: z
    .string()
    .max(500, "Description is too long")
    .optional(),
  isActive: z.boolean().optional(),
});

// File upload schemas
export const fileUploadSchema = z.object({
  fileName: z
    .string()
    .min(1, "File name is required")
    .max(255, "File name is too long")
    .refine((name) => {
      const allowedExtensions = [".pdf", ".doc", ".docx"];
      return allowedExtensions.some(ext => name.toLowerCase().endsWith(ext));
    }, "Only PDF, DOC, and DOCX files are allowed"),
  fileSize: z
    .number()
    .int()
    .min(1, "File size must be greater than 0")
    .max(10 * 1024 * 1024, "File size cannot exceed 10MB"), // 10MB limit
  mimeType: z
    .string()
    .refine((type) => {
      const allowedTypes = [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      ];
      return allowedTypes.includes(type);
    }, "Invalid file type. Only PDF, DOC, and DOCX files are allowed"),
});

// Pagination schemas
export const paginationSchema = z.object({
  page: z.coerce
    .number()
    .int()
    .min(1, "Page must be at least 1")
    .default(1),
  limit: z.coerce
    .number()
    .int()
    .min(1, "Limit must be at least 1")
    .max(100, "Limit cannot exceed 100")
    .default(10),
});

export const sortOrderSchema = z.enum(["asc", "desc"]).default("desc");

// Search and filter schemas
export const searchSchema = z.object({
  query: z
    .string()
    .max(100, "Search query is too long")
    .optional(),
  ...paginationSchema.shape,
});

export const apiKeyListSchema = z.object({
  ...searchSchema.shape,
  sortBy: z.enum(["name", "createdAt", "lastUsedAt"]).default("createdAt"),
  sortOrder: sortOrderSchema,
  isActive: z
    .string()
    .transform((val) => val === "true")
    .optional(),
});

// Audit log schemas
export const auditLogFilterSchema = z.object({
  ...paginationSchema.shape,
  action: z
    .string()
    .max(50, "Action filter is too long")
    .optional(),
  entityType: z
    .string()
    .max(50, "Entity type filter is too long")
    .optional(),
  userId: uuidSchema.optional(),
  startDate: z
    .string()
    .datetime({ message: "Invalid start date format" })
    .optional(),
  endDate: z
    .string()
    .datetime({ message: "Invalid end date format" })
    .optional(),
}).refine((data) => {
  if (data.startDate && data.endDate) {
    return new Date(data.startDate) <= new Date(data.endDate);
  }
  return true;
}, {
  message: "Start date must be before end date",
  path: ["startDate"],
});

// API response schemas
export const successResponseSchema = z.object({
  success: z.literal(true),
  data: z.any(),
  message: z.string().optional(),
});

export const errorResponseSchema = z.object({
  success: z.literal(false),
  error: z.string(),
  code: z.string().optional(),
  details: z.any().optional(),
});

export const paginatedResponseSchema = z.object({
  success: z.literal(true),
  data: z.array(z.any()),
  pagination: z.object({
    page: z.number(),
    limit: z.number(),
    total: z.number(),
    totalPages: z.number(),
  }),
});

// Type exports for use in other files
export type SignUpInput = z.infer<typeof signUpSchema>;
export type SignInInput = z.infer<typeof signInSchema>;
export type CreateOrganizationInput = z.infer<typeof createOrganizationSchema>;
export type UpdateOrganizationInput = z.infer<typeof updateOrganizationSchema>;
export type InviteMemberInput = z.infer<typeof inviteMemberSchema>;
export type CreateApiKeyInput = z.infer<typeof createApiKeySchema>;
export type UpdateApiKeyInput = z.infer<typeof updateApiKeySchema>;
export type FileUploadInput = z.infer<typeof fileUploadSchema>;
export type PaginationInput = z.infer<typeof paginationSchema>;
export type ApiKeyListInput = z.infer<typeof apiKeyListSchema>;
export type AuditLogFilterInput = z.infer<typeof auditLogFilterSchema>;