import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { useLanguage } from '../contexts/LanguageContext';
import { useData, User } from '../contexts/DataContext';
import { toast } from 'sonner@2.0.3';

interface ManagerAssignmentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User | null;
}

export function ManagerAssignmentModal({ open, onOpenChange, user }: ManagerAssignmentModalProps) {
  const { t } = useLanguage();
  const { managers, updateUser } = useData();
  const [selectedManagerId, setSelectedManagerId] = useState('');

  useEffect(() => {
    if (user) {
      setSelectedManagerId(user.assignedManagerId || '');
    }
  }, [user]);

  if (!user) return null;

  const activeManagers = managers.filter(m => m.status === 'Active');

  const handleAssign = () => {
    if (!selectedManagerId) {
      toast.error('Please select a manager');
      return;
    }

    const manager = managers.find(m => m.id === selectedManagerId);
    if (!manager) return;

    updateUser(user.id, {
      assignedManagerId: manager.id,
      assignedManagerName: manager.fullName,
    });

    toast.success(`${user.fullName} has been assigned to ${manager.fullName}`);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Assign Manager to User</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="p-4 bg-blue-50 rounded-lg">
            <div className="text-sm text-gray-600 mb-1">User</div>
            <div>{user.fullName}</div>
            <div className="text-sm text-gray-600">{user.department}</div>
          </div>

          <div>
            <Label htmlFor="manager-select">Select Manager *</Label>
            <Select value={selectedManagerId} onValueChange={setSelectedManagerId}>
              <SelectTrigger id="manager-select">
                <SelectValue placeholder="Choose a manager" />
              </SelectTrigger>
              <SelectContent>
                {activeManagers.map(manager => (
                  <SelectItem key={manager.id} value={manager.id}>
                    {manager.fullName} - {manager.jobTitle}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {user.assignedManagerName && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
              <div className="text-sm text-amber-800">
                Currently assigned to: <strong>{user.assignedManagerName}</strong>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t('cancel')}
          </Button>
          <Button onClick={handleAssign} disabled={!selectedManagerId}>
            Assign Manager
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}