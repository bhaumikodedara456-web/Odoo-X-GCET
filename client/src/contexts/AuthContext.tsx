import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { userApi } from '@/services/api';

// Define user roles
export type UserRole = 'admin' | 'vendor' | 'customer';

// User interface
export interface User {
  id: number;
  role: UserRole;
  name?: string;
  email?: string;
  companyName?: string;
  gstin?: string;
  createdAt?: string;
}

// Auth context interface
interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  hasRole: (roles: UserRole[]) => boolean;
  hasPermission: (permission: string) => boolean;
  isLoading: boolean;
}

// Create context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Auth provider props
interface AuthProviderProps {
  children: ReactNode;
}

// Permission mapping based on roles
const rolePermissions: Record<UserRole, string[]> = {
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

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check if user is authenticated on app load
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem('accessToken');
        const userData = localStorage.getItem('user');
        
        if (token && userData) {
          const parsedUser = JSON.parse(userData);
          setUser(parsedUser);
        }
      } catch (error) {
        console.error('Error checking authentication:', error);
        // Clear invalid auth data
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  // Login function
  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      const response = await userApi.login(email, password);
      
      if (response && response.user) {
        // Store user data in localStorage
        localStorage.setItem('user', JSON.stringify(response.user));
        
        setUser(response.user);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // Logout function
  const logout = () => {
    // Clear all auth data
    localStorage.removeItem('user');
    setUser(null);
    
    // Redirect to login page
    window.location.href = '/login';
  };

  // Refresh user data
  const refreshUser = async () => {
    try {
      const userData = localStorage.getItem('user');
      if (userData) {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
      }
    } catch (error) {
      console.error('Error refreshing user:', error);
      logout();
    }
  };

  // Check if user has required role
  const hasRole = (roles: UserRole[]): boolean => {
    if (!user) return false;
    return roles.includes(user.role);
  };

  // Check if user has specific permission
  const hasPermission = (permission: string): boolean => {
    if (!user) return false;
    const permissions = rolePermissions[user.role] || [];
    return permissions.includes(permission);
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    login,
    logout,
    refreshUser,
    hasRole,
    hasPermission,
    isLoading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook to use auth context
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Helper hook for role-based rendering
export function useRole(roles: UserRole[]) {
  const { hasRole } = useAuth();
  return hasRole(roles);
}

// Helper hook for permission-based rendering
export function usePermission(permission: string) {
  const { hasPermission } = useAuth();
  return hasPermission(permission);
}