import { db, tenantSchema } from "../db";
import { eq, and } from "drizzle-orm";
import type { User } from "better-auth";

export type OrganizationRole = "super_admin" | "admin" | "user";

export interface OrganizationMember {
  id: string;
  organizationId: string;
  userId: string;
  role: OrganizationRole;
  isActive: boolean;
  joinedAt: Date;
  user?: {
    id: string;
    name: string;
    email: string;
  };
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  createdById: string;
}

/**
 * Get user's organization memberships
 */
export async function getUserOrganizations(userId: string): Promise<OrganizationMember[]> {
  const memberships = await db
    .select()
    .from(tenantSchema.organizationMember)
    .where(
      and(
        eq(tenantSchema.organizationMember.userId, userId),
        eq(tenantSchema.organizationMember.isActive, true)
      )
    );

  return memberships.map(membership => ({
    ...membership,
    role: membership.role as OrganizationRole,
  }));
}

/**
 * Get organization by ID with permission check
 */
export async function getOrganization(
  organizationId: string,
  userId: string
): Promise<Organization | null> {
  // First check if user has access to this organization
  const membership = await db
    .select()
    .from(tenantSchema.organizationMember)
    .where(
      and(
        eq(tenantSchema.organizationMember.organizationId, organizationId),
        eq(tenantSchema.organizationMember.userId, userId),
        eq(tenantSchema.organizationMember.isActive, true)
      )
    )
    .limit(1);

  if (membership.length === 0) {
    return null; // User doesn't have access
  }

  const [organization] = await db
    .select()
    .from(tenantSchema.organization)
    .where(
      and(
        eq(tenantSchema.organization.id, organizationId),
        eq(tenantSchema.organization.isActive, true)
      )
    )
    .limit(1);

  return organization || null;
}

/**
 * Check if user has specific role in organization
 */
export async function hasOrganizationRole(
  userId: string,
  organizationId: string,
  requiredRole: OrganizationRole | OrganizationRole[]
): Promise<boolean> {
  const membership = await db
    .select()
    .from(tenantSchema.organizationMember)
    .where(
      and(
        eq(tenantSchema.organizationMember.userId, userId),
        eq(tenantSchema.organizationMember.organizationId, organizationId),
        eq(tenantSchema.organizationMember.isActive, true)
      )
    )
    .limit(1);

  if (membership.length === 0) {
    return false;
  }

  const userRole = membership[0]?.role as OrganizationRole;
  const rolesArray = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
  
  return rolesArray.includes(userRole);
}

/**
 * Check if user is admin (admin or super_admin) in organization
 */
export async function isOrganizationAdmin(
  userId: string,
  organizationId: string
): Promise<boolean> {
  return hasOrganizationRole(userId, organizationId, ["admin", "super_admin"]);
}

/**
 * Get user's highest role across all organizations
 */
export async function getUserHighestRole(userId: string): Promise<OrganizationRole | null> {
  const memberships = await getUserOrganizations(userId);
  
  if (memberships.length === 0) {
    return null;
  }

  // Role hierarchy: super_admin > admin > user
  if (memberships.some(m => m.role === "super_admin")) {
    return "super_admin";
  }
  if (memberships.some(m => m.role === "admin")) {
    return "admin";
  }
  return "user";
}

/**
 * Create organization membership
 */
export async function addOrganizationMember(
  organizationId: string,
  userId: string,
  role: OrganizationRole = "user"
): Promise<OrganizationMember> {
  const [membership] = await db
    .insert(tenantSchema.organizationMember)
    .values({
      organizationId,
      userId,
      role,
      isActive: true,
    })
    .returning();

  return membership as OrganizationMember;
}

/**
 * Update organization member role
 */
export async function updateOrganizationMemberRole(
  membershipId: string,
  newRole: OrganizationRole,
  updatedBy: string
): Promise<boolean> {
  const result = await db
    .update(tenantSchema.organizationMember)
    .set({
      role: newRole,
      updatedAt: new Date(),
    })
    .where(eq(tenantSchema.organizationMember.id, membershipId));

  return result.rowCount > 0;
}

/**
 * Remove user from organization
 */
export async function removeOrganizationMember(
  organizationId: string,
  userId: string
): Promise<boolean> {
  const result = await db
    .update(tenantSchema.organizationMember)
    .set({
      isActive: false,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(tenantSchema.organizationMember.organizationId, organizationId),
        eq(tenantSchema.organizationMember.userId, userId)
      )
    );

  return result.rowCount > 0;
}