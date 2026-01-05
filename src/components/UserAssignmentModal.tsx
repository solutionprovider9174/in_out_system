import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Checkbox } from './ui/checkbox';
import { Badge } from './ui/badge';
import { useLanguage } from '../contexts/LanguageContext';
import { useData } from '../contexts/DataContext';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner@2.0.3';

interface UserAssignmentModalProps {
  open: boolean;
  onClose: () => void;
}

export function UserAssignmentModal({ open, onClose }: UserAssignmentModalProps) {
  const { t } = useLanguage();
  const { users, services, pcs, checkInUser } = useData();
  const { currentUser } = useAuth();
  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [selectedPCId, setSelectedPCId] = useState('');

  const availablePCs = pcs.filter(pc => pc.status === 'Available');
  // Only show users assigned to this manager
  const myUsers = users.filter(u => u.status === 'Active' && u.assignedManagerId === currentUser?.id);

  const handleServiceToggle = (serviceId: string) => {
    setSelectedServices(prev =>
      prev.includes(serviceId)
        ? prev.filter(id => id !== serviceId)
        : [...prev, serviceId]
    );
  };

  const handleAssign = () => {
    if (!selectedUserId || selectedServices.length === 0 || !selectedPCId) {
      toast.error('Please select user, at least one service, and a PC');
      return;
    }

    const user = users.find(u => u.id === selectedUserId);
    const pc = pcs.find(p => p.id === selectedPCId);
    
    if (!user || !pc || !currentUser) return;

    checkInUser({
      userId: user.id,
      userName: user.fullName,
      faculty: user.faculty,
      department: user.department,
      managerId: currentUser.id,
      managerName: currentUser.name,
      services: selectedServices,
      pcNumber: pc.deviceNumber,
    });

    toast.success(`${user.fullName} has been checked in successfully!`);
    
    // Reset form
    setSelectedUserId('');
    setSelectedServices([]);
    setSelectedPCId('');
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{t('assignServices')}</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          {/* User Selection */}
          <div>
            <Label htmlFor="user-select">{t('user')}</Label>
            <Select value={selectedUserId} onValueChange={setSelectedUserId}>
              <SelectTrigger id="user-select">
                <SelectValue placeholder="Select user" />
              </SelectTrigger>
              <SelectContent>
                {myUsers.map(user => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.fullName} - {user.department}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedUserId && (() => {
              const user = users.find(u => u.id === selectedUserId);
              return user ? (
                <div className="mt-2 p-3 bg-blue-50 rounded-lg">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-gray-600">Faculty:</span> {user.faculty}
                    </div>
                    <div>
                      <span className="text-gray-600">Department:</span> {user.department}
                    </div>
                    <div>
                      <span className="text-gray-600">Job Title:</span> {user.jobTitle}
                    </div>
                    <div>
                      <span className="text-gray-600">RFID:</span> {user.rfidCardId}
                    </div>
                  </div>
                </div>
              ) : null;
            })()}
          </div>

          {/* Service Selection */}
          <div>
            <Label>{t('selectServices')}</Label>
            <div className="mt-2 grid grid-cols-2 gap-3 max-h-64 overflow-y-auto p-4 border rounded-lg">
              {services.filter(s => s.active).map(service => (
                <div key={service.id} className="flex items-start space-x-2">
                  <Checkbox
                    id={`service-${service.id}`}
                    checked={selectedServices.includes(service.id)}
                    onCheckedChange={() => handleServiceToggle(service.id)}
                  />
                  <label
                    htmlFor={`service-${service.id}`}
                    className="text-sm cursor-pointer flex-1"
                  >
                    <div>{service.serviceName}</div>
                    <div className="text-xs text-gray-500">{service.type}</div>
                  </label>
                </div>
              ))}
            </div>
            {selectedServices.length > 0 && (
              <div className="mt-2 flex gap-2 flex-wrap">
                {selectedServices.map(serviceId => {
                  const service = services.find(s => s.id === serviceId);
                  return service ? (
                    <Badge key={serviceId} variant="secondary">
                      {service.serviceName}
                    </Badge>
                  ) : null;
                })}
              </div>
            )}
          </div>

          {/* PC Selection */}
          <div>
            <Label htmlFor="pc-select">{t('assignPC')}</Label>
            <Select value={selectedPCId} onValueChange={setSelectedPCId}>
              <SelectTrigger id="pc-select">
                <SelectValue placeholder="Select PC" />
              </SelectTrigger>
              <SelectContent>
                {availablePCs.map(pc => (
                  <SelectItem key={pc.id} value={pc.id}>
                    {pc.deviceNumber} - {pc.location}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {availablePCs.length === 0 && (
              <p className="text-sm text-amber-600 mt-2">
                No PCs available. Please wait for a PC to become free.
              </p>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            {t('cancel')}
          </Button>
          <Button
            onClick={handleAssign}
            disabled={!selectedUserId || selectedServices.length === 0 || !selectedPCId}
          >
            {t('checkIn')} {t('user')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}