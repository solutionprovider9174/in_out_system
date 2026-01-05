import React from 'react';
import { LayoutDashboard, Users, UserCog, Briefcase, Monitor, BarChart3, LogOut, Menu, Building2, Building } from 'lucide-react';
import { Button } from './ui/button';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';

interface NavigationProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  onLogout: () => void;
}

export function Navigation({ currentPage, onNavigate, onLogout }: NavigationProps) {
  const { t, language, setLanguage } = useLanguage();
  const { currentUser } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const adminMenuItems = [
    { id: 'dashboard', label: t('dashboard'), icon: LayoutDashboard },
    { id: 'users', label: t('userManagement'), icon: Users },
    { id: 'managers', label: t('managerManagement'), icon: UserCog },
    { id: 'services', label: t('serviceManagement'), icon: Briefcase },
    { id: 'pcs', label: t('pcManagement'), icon: Monitor },
    { id: 'faculties', label: 'Faculty Management', icon: Building2 },
    { id: 'departments', label: 'Department Management', icon: Building },
    { id: 'user-stats', label: t('userStatistics'), icon: BarChart3 },
    { id: 'manager-stats', label: t('managerStatistics'), icon: BarChart3 },
  ];

  const managerMenuItems = [
    { id: 'dashboard', label: t('dashboard'), icon: LayoutDashboard },
    { id: 'users', label: t('userManagement'), icon: Users },
    { id: 'user-stats', label: t('userStatistics'), icon: BarChart3 },
    { id: 'manager-stats', label: t('managerStatistics'), icon: BarChart3 },
  ];

  const menuItems = currentUser?.role === 'admin' ? adminMenuItems : managerMenuItems;

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r">
        {/* Logo */}
        <div className="flex items-center justify-center h-16 border-b bg-gradient-to-r from-blue-600 to-indigo-600">
          <h1 className="text-xl text-white">RFID System</h1>
        </div>

        {/* User Info */}
        <div className="p-4 border-b">
          <div className="text-sm text-gray-600">{t(currentUser?.role || 'user')}</div>
          <div>{currentUser?.name}</div>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 overflow-y-auto p-4">
          <ul className="space-y-2">
            {menuItems.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => onNavigate(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    currentPage === item.id
                      ? 'bg-blue-50 text-blue-600'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {/* Language & Logout */}
        <div className="p-4 border-t space-y-2">
          <div className="flex gap-2">
            <Button
              onClick={() => setLanguage('en')}
              variant={language === 'en' ? 'default' : 'outline'}
              size="sm"
              className="flex-1"
            >
              EN
            </Button>
            <Button
              onClick={() => setLanguage('zh')}
              variant={language === 'zh' ? 'default' : 'outline'}
              size="sm"
              className="flex-1"
            >
              中文
            </Button>
          </div>
          <Button
            onClick={onLogout}
            variant="outline"
            className="w-full gap-2"
          >
            <LogOut className="w-4 h-4" />
            {t('logout')}
          </Button>
        </div>
      </div>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b z-50 flex items-center justify-between px-4">
        <h1 className="text-xl">RFID System</h1>
        <Button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          variant="ghost"
          size="sm"
        >
          <Menu className="w-6 h-6" />
        </Button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/50" onClick={() => setMobileMenuOpen(false)}>
          <div className="absolute right-0 top-0 bottom-0 w-64 bg-white" onClick={(e) => e.stopPropagation()}>
            <div className="p-4 border-b">
              <div className="text-sm text-gray-600">{t(currentUser?.role || 'user')}</div>
              <div>{currentUser?.name}</div>
            </div>

            <nav className="p-4">
              <ul className="space-y-2">
                {menuItems.map((item) => (
                  <li key={item.id}>
                    <button
                      onClick={() => {
                        onNavigate(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                        currentPage === item.id
                          ? 'bg-blue-50 text-blue-600'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <item.icon className="w-5 h-5" />
                      <span>{item.label}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="absolute bottom-0 left-0 right-0 p-4 border-t space-y-2">
              <div className="flex gap-2">
                <Button
                  onClick={() => setLanguage('en')}
                  variant={language === 'en' ? 'default' : 'outline'}
                  size="sm"
                  className="flex-1"
                >
                  EN
                </Button>
                <Button
                  onClick={() => setLanguage('zh')}
                  variant={language === 'zh' ? 'default' : 'outline'}
                  size="sm"
                  className="flex-1"
                >
                  中文
                </Button>
              </div>
              <Button
                onClick={() => {
                  onLogout();
                  setMobileMenuOpen(false);
                }}
                variant="outline"
                className="w-full gap-2"
              >
                <LogOut className="w-4 h-4" />
                {t('logout')}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}