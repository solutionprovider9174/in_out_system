import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { useLanguage } from '../contexts/LanguageContext';
import { User } from '../contexts/DataContext';
import { User as UserIcon, Phone, Briefcase, Building2, GraduationCap, CreditCard, AlertCircle, CheckCircle2 } from 'lucide-react';

interface UserInfoModalProps {
  open: boolean;
  onClose: () => void;
  user: User | null;
  isRegistered: boolean;
}

export function UserInfoModal({ open, onClose, user, isRegistered }: UserInfoModalProps) {
  const { t } = useLanguage();

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserIcon className="w-5 h-5" />
            RFID Scan Result
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          {!isRegistered ? (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>{t('userNotFound')}</strong>
                <p className="mt-2 text-sm">
                  This RFID card is not registered in the system. Please contact an administrator to register.
                </p>
              </AlertDescription>
            </Alert>
          ) : user ? (
            <>
              {/* Success Alert */}
              <Alert className="bg-green-50 border-green-200">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-800">
                  <strong>User Recognized!</strong>
                </AlertDescription>
              </Alert>

              {/* Status Badge */}
              <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg">
                <div>
                  <div className="text-2xl mb-1">{user.fullName}</div>
                  <div className="text-sm text-gray-600">{user.userId}</div>
                </div>
                <Badge
                  variant={user.status === 'Active' ? 'default' : user.status === 'Pending' ? 'secondary' : 'destructive'}
                  className="text-lg px-4 py-1"
                >
                  {user.status}
                </Badge>
              </div>

              {/* Manager Assignment Status */}
              {user.assignedManagerName ? (
                <Alert className="bg-blue-50 border-blue-200">
                  <CheckCircle2 className="h-4 w-4 text-blue-600" />
                  <AlertDescription className="text-blue-800">
                    <strong>Assigned Manager:</strong> {user.assignedManagerName}
                    <p className="text-sm mt-1">Please wait for your manager to assign you services and a workstation.</p>
                  </AlertDescription>
                </Alert>
              ) : (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>No Manager Assigned</strong>
                    <p className="text-sm mt-1">Please contact an administrator to assign you to a manager.</p>
                  </AlertDescription>
                </Alert>
              )}

              {/* User Details */}
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <Phone className="w-5 h-5 text-gray-600" />
                  <div className="flex-1">
                    <div className="text-xs text-gray-600">{t('phoneNumber')}</div>
                    <div>{user.phoneNumber}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <Briefcase className="w-5 h-5 text-gray-600" />
                  <div className="flex-1">
                    <div className="text-xs text-gray-600">{t('jobTitle')}</div>
                    <div>{user.jobTitle}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <GraduationCap className="w-5 h-5 text-gray-600" />
                  <div className="flex-1">
                    <div className="text-xs text-gray-600">{t('faculty')}</div>
                    <div>{user.faculty}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <Building2 className="w-5 h-5 text-gray-600" />
                  <div className="flex-1">
                    <div className="text-xs text-gray-600">{t('department')}</div>
                    <div>{user.department}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <CreditCard className="w-5 h-5 text-gray-600" />
                  <div className="flex-1">
                    <div className="text-xs text-gray-600">{t('rfidCardId')}</div>
                    <code className="text-sm bg-gray-200 px-2 py-1 rounded">{user.rfidCardId}</code>
                  </div>
                </div>
              </div>

              {/* Warning if not Active */}
              {user.status === 'Blocked' && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <div className="text-sm text-red-800">
                    🚫 This user is blocked. Please contact an administrator.
                  </div>
                </div>
              )}
            </>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}