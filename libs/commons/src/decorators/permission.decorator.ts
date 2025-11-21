import { SetMetadata } from '@nestjs/common';

export const PERMISSIONS_KEY = 'permissions';
export const REQUIRE_PERMISSION_KEY = 'requirePermission';

/**
 * Decorator to specify required permission for an endpoint
 * @param permissionName - Name of the permission required (e.g., 'CREATE', 'READ', 'MANAGE_USERS')
 */
export const RequirePermission = (permissionName: string) => 
    SetMetadata(REQUIRE_PERMISSION_KEY, permissionName);

/**
 * Decorator to specify multiple required permissions (user needs at least one)
 * @param permissionNames - Array of permission names
 */
export const RequireAnyPermission = (...permissionNames: string[]) => 
    SetMetadata(PERMISSIONS_KEY, permissionNames);

