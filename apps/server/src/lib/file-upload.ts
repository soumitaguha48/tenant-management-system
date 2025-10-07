import { writeFile, mkdir, access, constants } from "fs";
import { promisify } from "util";
import path from "path";
import crypto from "crypto";
import { fileUploadSchema } from "./validations";

const writeFileAsync = promisify(writeFile);
const mkdirAsync = promisify(mkdir);
const accessAsync = promisify(access);

export interface UploadConfig {
  maxFileSize: number;
  allowedMimeTypes: string[];
  uploadDir: string;
}

export interface UploadResult {
  fileName: string;
  originalFileName: string;
  fileSize: number;
  mimeType: string;
  fileHash: string;
  storageUrl: string;
}

// Default configuration
const defaultConfig: UploadConfig = {
  maxFileSize: parseInt(process.env.MAX_FILE_SIZE || "10485760"), // 10MB
  allowedMimeTypes: [
    "application/pdf",
    "application/msword", 
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ],
  uploadDir: process.env.UPLOAD_DIR || "./uploads",
};

/**
 * Validate file before upload
 */
export function validateFile(
  fileName: string,
  fileSize: number,
  mimeType: string,
  config: UploadConfig = defaultConfig
): void {
  // Validate using Zod schema
  fileUploadSchema.parse({
    fileName,
    fileSize,
    mimeType,
  });

  // Additional security checks
  if (fileSize > config.maxFileSize) {
    throw new Error(`File size exceeds maximum allowed size of ${config.maxFileSize} bytes`);
  }

  if (!config.allowedMimeTypes.includes(mimeType)) {
    throw new Error(`File type ${mimeType} is not allowed`);
  }

  // Check for suspicious file names
  const suspiciousPatterns = [
    /\.\./,           // Path traversal
    /[<>:"|?*]/,      // Invalid characters
    /^\./,            // Hidden files
    /\.(exe|bat|cmd|scr|com|pif)$/i,  // Executable files
  ];

  if (suspiciousPatterns.some(pattern => pattern.test(fileName))) {
    throw new Error("File name contains invalid or suspicious characters");
  }
}

/**
 * Generate secure file name
 */
export function generateSecureFileName(originalFileName: string): string {
  const extension = path.extname(originalFileName).toLowerCase();
  const timestamp = Date.now();
  const random = crypto.randomBytes(16).toString("hex");
  
  return `${timestamp}-${random}${extension}`;
}

/**
 * Calculate file hash for integrity verification
 */
export function calculateFileHash(buffer: Buffer): string {
  return crypto.createHash("sha256").update(buffer).digest("hex");
}

/**
 * Ensure upload directory exists
 */
export async function ensureUploadDir(uploadDir: string): Promise<void> {
  try {
    await accessAsync(uploadDir, constants.F_OK);
  } catch {
    // Directory doesn't exist, create it
    await mkdirAsync(uploadDir, { recursive: true });
  }
}

/**
 * Get organization-specific upload directory
 */
export function getOrganizationUploadDir(
  organizationId: string,
  baseDir: string = defaultConfig.uploadDir
): string {
  return path.join(baseDir, organizationId, "nda-documents");
}

/**
 * Save file to disk with security checks
 */
export async function saveFile(
  buffer: Buffer,
  originalFileName: string,
  organizationId: string,
  config: UploadConfig = defaultConfig
): Promise<UploadResult> {
  // Get MIME type from buffer (more reliable than client-provided)
  const mimeType = getMimeTypeFromBuffer(buffer);
  
  // Validate file
  validateFile(originalFileName, buffer.length, mimeType, config);
  
  // Generate secure file name
  const secureFileName = generateSecureFileName(originalFileName);
  
  // Calculate file hash
  const fileHash = calculateFileHash(buffer);
  
  // Get organization-specific upload directory
  const uploadDir = getOrganizationUploadDir(organizationId, config.uploadDir);
  
  // Ensure directory exists
  await ensureUploadDir(uploadDir);
  
  // Full file path
  const filePath = path.join(uploadDir, secureFileName);
  
  // Save file
  await writeFileAsync(filePath, buffer);
  
  return {
    fileName: secureFileName,
    originalFileName,
    fileSize: buffer.length,
    mimeType,
    fileHash,
    storageUrl: filePath,
  };
}

/**
 * Get MIME type from buffer
 */
function getMimeTypeFromBuffer(buffer: Buffer): string {
  // Check magic numbers/signatures
  const header = buffer.toString("hex", 0, 10);
  
  // PDF signature
  if (buffer.toString("ascii", 0, 4) === "%PDF") {
    return "application/pdf";
  }
  
  // Office documents (ZIP-based)
  if (header.startsWith("504b0304")) {
    // This is a ZIP file, could be DOCX
    // For more accurate detection, we'd need to check the content
    return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  }
  
  // Legacy DOC files
  if (header.startsWith("d0cf11e0a1b11ae1")) {
    return "application/msword";
  }
  
  throw new Error("Unknown or unsupported file type");
}

/**
 * Create file upload middleware for handling multipart form data
 */
export function createFileUploadHandler(organizationId: string) {
  return async (req: Request): Promise<UploadResult> => {
    const formData = await req.formData();
    const file = formData.get("file") as File;
    
    if (!file) {
      throw new Error("No file provided");
    }
    
    const buffer = Buffer.from(await file.arrayBuffer());
    
    return saveFile(buffer, file.name, organizationId);
  };
}

/**
 * Validate and sanitize file name for display
 */
export function sanitizeFileName(fileName: string): string {
  return fileName
    .replace(/[<>:"|?*]/g, "_")  // Replace invalid characters
    .replace(/\.\./g, "_")       // Remove path traversal
    .substring(0, 255);          // Limit length
}

/**
 * Check if file exists and is accessible
 */
export async function fileExists(filePath: string): Promise<boolean> {
  try {
    await accessAsync(filePath, constants.F_OK);
    return true;
  } catch {
    return false;
  }
}

/**
 * Audit log entry for file operations
 */
export interface FileAuditLog {
  action: "upload" | "download" | "delete";
  fileName: string;
  organizationId: string;
  userId: string;
  ipAddress?: string;
  userAgent?: string;
  timestamp: Date;
  success: boolean;
  error?: string;
}

/**
 * Create audit log entry for file operations
 */
export function createFileAuditLog(
  action: FileAuditLog["action"],
  fileName: string,
  organizationId: string,
  userId: string,
  success: boolean,
  metadata?: { ipAddress?: string; userAgent?: string; error?: string }
): FileAuditLog {
  const log: FileAuditLog = {
    action,
    fileName,
    organizationId,
    userId,
    timestamp: new Date(),
    success,
  };

  if (metadata?.ipAddress) {
    log.ipAddress = metadata.ipAddress;
  }
  
  if (metadata?.userAgent) {
    log.userAgent = metadata.userAgent;
  }
  
  if (metadata?.error) {
    log.error = metadata.error;
  }

  return log;
}