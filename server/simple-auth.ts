import { eq } from "drizzle-orm";
import { storage } from "./storage";

// Simple authentication without JWT for now to preserve existing structure
export async function authenticateUser(email: string, password: string): Promise<any> {
  try {
    const user = await storage.getUserByEmail(email);
    
    if (user && user.password) {
      // Try to dynamically import bcrypt for password comparison
      try {
        const bcrypt = await import('bcrypt');
        // First try bcrypt comparison (for hashed passwords)
        const isBcryptValid = await bcrypt.default.compare(password, user.password);
        if (isBcryptValid) {
          // Return user without password
          const { password: _, ...userWithoutPassword } = user;
          return userWithoutPassword;
        }
      } catch (bcryptError) {
        // If bcrypt is not available, fallback to plain text comparison
        console.warn('Bcrypt not available, using plain text comparison:', bcryptError);
      }
      
      // Fallback: direct comparison for plain text passwords (for backward compatibility)
      if (user.password === password) {
        const { password: _, ...userWithoutPassword } = user;
        return userWithoutPassword;
      }
    }
    
    return null;
  } catch (error) {
    console.error('Authentication error:', error);
    return null;
  }
}

// Simple role checking middleware
export function checkUserRole(requiredRole: string) {
  return (req: any, res: any, next: any) => {
    const userRole = req.headers['x-user-role'];
    
    if (!userRole) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    if (requiredRole === 'admin' && userRole !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    
    if (requiredRole === 'vendor' && userRole !== 'admin' && userRole !== 'vendor') {
      return res.status(403).json({ error: 'Vendor or admin access required' });
    }
    
    next();
  };
}