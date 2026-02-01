import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';

// Define user roles
export type UserRole = 'admin' | 'vendor' | 'customer';

// JWT payload interface
export interface JwtPayload {
  userId: number;
  email: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

// Authentication configuration
const JWT_SECRET = process.env.JWT_SECRET || 'rental-manager-secret-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'rental-manager-refresh-secret-key';
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

/**
 * Generate access token for user
 */
export function generateAccessToken(payload: Omit<JwtPayload, 'iat' | 'exp'>): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN } as jwt.SignOptions);
}

/**
 * Generate refresh token for user
 */
export function generateRefreshToken(payload: Omit<JwtPayload, 'iat' | 'exp'>): string {
  return jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: JWT_REFRESH_EXPIRES_IN } as jwt.SignOptions);
}

/**
 * Verify access token
 */
export function verifyAccessToken(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JwtPayload;
  } catch (error) {
    return null;
  }
}

/**
 * Verify refresh token
 */
export function verifyRefreshToken(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, JWT_REFRESH_SECRET) as JwtPayload;
  } catch (error) {
    return null;
  }
}

/**
 * Authentication middleware - checks if user is authenticated
 */
export function authenticateToken(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  const decoded = verifyAccessToken(token);
  if (!decoded) {
    return res.status(403).json({ error: 'Invalid or expired token' });
  }

  // Add user info to request
  (req as any).user = decoded;
  next();
}

/**
 * Authorization middleware - checks if user has required role
 */
export function requireRole(roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user as JwtPayload;
    
    if (!user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (!roles.includes(user.role)) {
      return res.status(403).json({ 
        error: `Access denied. Required role(s): ${roles.join(', ')}` 
      });
    }

    next();
  };
}

/**
 * Authorization middleware - checks if user can perform admin actions
 */
export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  return requireRole(['admin'])(req, res, next);
}

/**
 * Authorization middleware - checks if user can perform vendor actions
 */
export function requireVendor(req: Request, res: Response, next: NextFunction) {
  return requireRole(['admin', 'vendor'])(req, res, next);
}

/**
 * Authorization middleware - checks if user can perform customer actions
 */
export function requireCustomer(req: Request, res: Response, next: NextFunction) {
  return requireRole(['admin', 'vendor', 'customer'])(req, res, next);
}

/**
 * Check if user has permission to access a resource
 */
export function hasPermission(userRole: UserRole, requiredRoles: UserRole[]): boolean {
  return requiredRoles.includes(userRole);
}

/**
 * Get user permissions based on role
 */
export function getUserPermissions(role: UserRole): string[] {
  const permissions: Record<UserRole, string[]> = {
    admin: [
      'read:users',
      'write:users',
      'delete:users',
      'read:products',
      'write:products',
      'delete:products',
      'read:orders',
      'write:orders',
      'delete:orders',
      'read:reports',
      'write:reports',
      'read:settings',
      'write:settings'
    ],
    vendor: [
      'read:products',
      'write:products',
      'read:orders',
      'write:orders',
      'read:reports'
    ],
    customer: [
      'read:products',
      'read:orders',
      'write:quotations'
    ]
  };

  return permissions[role] || [];
}

/**
 * Check if user has specific permission
 */
export function hasPermissionAction(userRole: UserRole, permission: string): boolean {
  const permissions = getUserPermissions(userRole);
  return permissions.includes(permission);
}