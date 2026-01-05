import React, { createContext, useContext, useState, ReactNode } from 'react';

type UserRole = 'admin' | 'manager' | 'user' | null;

interface AuthUser {
  id: string;
  name: string;
  role: UserRole;
  userId: string;
}

interface AuthContextType {
  currentUser: AuthUser | null;
  login: (userId: string, password: string, role: UserRole) => boolean;
  loginWithRFID: (rfidId: string) => boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mock credentials
const mockCredentials = {
  admin: { userId: 'admin', password: 'admin123', name: 'System Admin' },
  manager: { userId: 'manager', password: 'manager123', name: 'Dr. Robert Johnson' },
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);

  const login = (userId: string, password: string, role: UserRole): boolean => {
    if (role === 'admin' && userId === mockCredentials.admin.userId && password === mockCredentials.admin.password) {
      setCurrentUser({ id: '1', name: mockCredentials.admin.name, role: 'admin', userId });
      return true;
    }
    if (role === 'manager' && userId === mockCredentials.manager.userId && password === mockCredentials.manager.password) {
      setCurrentUser({ id: '1', name: mockCredentials.manager.name, role: 'manager', userId });
      return true;
    }
    return false;
  };

  const loginWithRFID = (rfidId: string): boolean => {
    // Mock RFID authentication - in real system this would validate against database
    if (rfidId) {
      setCurrentUser({ id: rfidId, name: 'RFID User', role: 'user', userId: rfidId });
      return true;
    }
    return false;
  };

  const logout = () => setCurrentUser(null);

  return (
    <AuthContext.Provider value={{ currentUser, login, loginWithRFID, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
