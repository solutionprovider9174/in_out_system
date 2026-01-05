import React, { useState } from 'react';
import { Toaster } from './components/ui/sonner';
import { LanguageProvider } from './contexts/LanguageContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { DataProvider, useData } from './contexts/DataContext';
import { RFIDLandingPage } from './components/RFIDLandingPage';
import { LoginModal } from './components/LoginModal';
import { Navigation } from './components/Navigation';
import { AdminDashboard } from './components/AdminDashboard';
import { ManagerDashboard } from './components/ManagerDashboard';
import { UserManagement } from './components/UserManagement';
import { ManagerManagement } from './components/ManagerManagement';
import { ServiceManagement } from './components/ServiceManagement';
import { PCManagement } from './components/PCManagement';
import { UserStatistics } from './components/UserStatistics';
import { ManagerStatistics } from './components/ManagerStatistics';
import { FacultyManagement } from './components/FacultyManagement';
import { DepartmentManagement } from './components/DepartmentManagement';
import { UserInfoModal } from './components/UserInfoModal';
import { toast } from 'sonner@2.0.3';

function AppContent() {
  const { currentUser, logout } = useAuth();
  const { users } = useData();
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [userInfoModalOpen, setUserInfoModalOpen] = useState(false);
  const [scannedUser, setScannedUser] = useState<any>(null);
  const [isRegistered, setIsRegistered] = useState(false);

  const handleRFIDScan = (rfidId: string) => {
    // Find user by RFID
    const user = users.find(u => u.rfidCardId === rfidId);
    
    if (!user) {
      setScannedUser(null);
      setIsRegistered(false);
      setUserInfoModalOpen(true);
      toast.error('User not found in system. Please contact administrator for registration.');
      return;
    }

    // User found
    setScannedUser(user);
    setIsRegistered(true);
    setUserInfoModalOpen(true);

    if (user.status === 'Blocked') {
      toast.error('This user is blocked. Please contact an administrator.');
      return;
    }

    if (!user.assignedManagerId) {
      toast.warning(`${user.fullName} is not assigned to a manager yet. Please contact an administrator.`);
      return;
    }

    if (user.status === 'Active' && user.assignedManagerId) {
      toast.success(`Welcome, ${user.fullName}! Assigned to ${user.assignedManagerName}. Please wait for service assignment.`);
    } else if (user.status === 'Pending') {
      toast.warning(`${user.fullName} is pending approval. Please contact a manager.`);
    }
  };

  const handleLogout = () => {
    logout();
    setCurrentPage('dashboard');
    toast.success('Logged out successfully');
  };

  // Show landing page if not logged in
  if (!currentUser) {
    return (
      <>
        <RFIDLandingPage
          onScan={handleRFIDScan}
          onAdminLogin={() => setLoginModalOpen(true)}
        />
        <LoginModal
          open={loginModalOpen}
          onClose={() => setLoginModalOpen(false)}
          onSuccess={() => toast.success('Login successful!')}
        />
        <UserInfoModal
          open={userInfoModalOpen}
          onClose={() => setUserInfoModalOpen(false)}
          user={scannedUser}
          isRegistered={isRegistered}
        />
      </>
    );
  }

  // Show admin/manager dashboard
  return (
    <div className="flex h-screen bg-gray-50">
      <Navigation
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        onLogout={handleLogout}
      />
      
      {/* Main Content */}
      <div className="flex-1 lg:pl-64">
        <div className="pt-16 lg:pt-0">
          <main className="p-6 lg:p-8">
            {currentPage === 'dashboard' && (
              currentUser.role === 'admin' ? <AdminDashboard /> : <ManagerDashboard />
            )}
            {currentPage === 'users' && <UserManagement />}
            {currentPage === 'managers' && currentUser.role === 'admin' && <ManagerManagement />}
            {currentPage === 'services' && currentUser.role === 'admin' && <ServiceManagement />}
            {currentPage === 'pcs' && currentUser.role === 'admin' && <PCManagement />}
            {currentPage === 'user-stats' && <UserStatistics />}
            {currentPage === 'manager-stats' && <ManagerStatistics />}
            {currentPage === 'faculties' && currentUser.role === 'admin' && <FacultyManagement />}
            {currentPage === 'departments' && currentUser.role === 'admin' && <DepartmentManagement />}
          </main>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <DataProvider>
          <AppContent />
          <Toaster position="top-right" />
        </DataProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}