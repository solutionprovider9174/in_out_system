import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';

interface LoginModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function LoginModal({ open, onClose, onSuccess }: LoginModalProps) {
  const { t } = useLanguage();
  const { login } = useAuth();
  const [adminUserId, setAdminUserId] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [managerUserId, setManagerUserId] = useState('');
  const [managerPassword, setManagerPassword] = useState('');
  const [error, setError] = useState('');

  const handleAdminLogin = () => {
    setError('');
    if (login(adminUserId, adminPassword, 'admin')) {
      onSuccess();
      onClose();
    } else {
      setError('Invalid credentials. Try: admin / admin123');
    }
  };

  const handleManagerLogin = () => {
    setError('');
    if (login(managerUserId, managerPassword, 'manager')) {
      onSuccess();
      onClose();
    } else {
      setError('Invalid credentials. Try: manager / manager123');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t('login')}</DialogTitle>
        </DialogHeader>
        
        <Tabs defaultValue="admin" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="admin">{t('admin')}</TabsTrigger>
            <TabsTrigger value="manager">{t('manager')}</TabsTrigger>
          </TabsList>
          
          <TabsContent value="admin" className="space-y-4">
            <div>
              <Label htmlFor="admin-userId">{t('userId')}</Label>
              <Input
                id="admin-userId"
                value={adminUserId}
                onChange={(e) => setAdminUserId(e.target.value)}
                placeholder="admin"
              />
            </div>
            <div>
              <Label htmlFor="admin-password">Password</Label>
              <Input
                id="admin-password"
                type="password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <Button onClick={handleAdminLogin} className="w-full">
              {t('login')} as {t('admin')}
            </Button>
          </TabsContent>
          
          <TabsContent value="manager" className="space-y-4">
            <div>
              <Label htmlFor="manager-userId">{t('userId')}</Label>
              <Input
                id="manager-userId"
                value={managerUserId}
                onChange={(e) => setManagerUserId(e.target.value)}
                placeholder="manager"
              />
            </div>
            <div>
              <Label htmlFor="manager-password">Password</Label>
              <Input
                id="manager-password"
                type="password"
                value={managerPassword}
                onChange={(e) => setManagerPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <Button onClick={handleManagerLogin} className="w-full">
              {t('login')} as {t('manager')}
            </Button>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
