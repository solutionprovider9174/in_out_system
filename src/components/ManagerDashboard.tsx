import React, { useState } from 'react';
import { Users, Activity, CheckCircle, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { useLanguage } from '../contexts/LanguageContext';
import { useData } from '../contexts/DataContext';
import { useAuth } from '../contexts/AuthContext';
import { UserAssignmentModal } from './UserAssignmentModal';

export function ManagerDashboard() {
  const { t } = useLanguage();
  const { users, services, checkInRecords, checkOutUser } = useData();
  const { currentUser } = useAuth();
  const [assignModalOpen, setAssignModalOpen] = useState(false);

  // Filter records managed by current manager - only users assigned to this manager
  const myUsers = users.filter(u => u.assignedManagerId === currentUser?.id);
  const myRecords = checkInRecords.filter(r => r.managerId === currentUser?.id);
  const activeCheckIns = myRecords.filter(r => r.status === 'checked-in');
  const todayRecords = myRecords.filter(r => {
    const today = new Date();
    const recordDate = new Date(r.checkInTime);
    return recordDate.toDateString() === today.toDateString();
  });
  const completedToday = todayRecords.filter(r => r.status === 'checked-out').length;

  const handleCheckOut = (recordId: string) => {
    if (confirm('Are you sure you want to check out this user?')) {
      checkOutUser(recordId);
    }
  };

  const stats = [
    {
      title: t('todayAssignedUsers'),
      value: todayRecords.length,
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Currently Active',
      value: activeCheckIns.length,
      icon: Activity,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Completed Today',
      value: completedToday,
      icon: CheckCircle,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
    {
      title: t('activeServices'),
      value: services.filter(s => s.active).length,
      icon: Clock,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl mb-2">{t('manager')} {t('dashboard')}</h1>
          <p className="text-gray-600">Manage user assignments and monitor work status</p>
        </div>
        <Button onClick={() => setAssignModalOpen(true)} size="lg">
          {t('assignServices')}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <Card key={index} className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm">{stat.title}</CardTitle>
              <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Active Users */}
      <Card>
        <CardHeader>
          <CardTitle>Active Users (Currently Checked In)</CardTitle>
        </CardHeader>
        <CardContent>
          {activeCheckIns.length === 0 ? (
            <p className="text-center text-gray-500 py-8">No users currently checked in</p>
          ) : (
            <div className="space-y-3">
              {activeCheckIns.map((record) => {
                const duration = Math.floor((new Date().getTime() - new Date(record.checkInTime).getTime()) / 1000 / 60);
                return (
                  <div
                    key={record.id}
                    className="flex items-center justify-between p-4 bg-green-50 rounded-lg border border-green-200"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div>
                          <div>{record.userName}</div>
                          <div className="text-sm text-gray-600">
                            {record.department} • PC: {record.pcNumber}
                          </div>
                        </div>
                        <Badge variant="secondary" className="bg-green-100">
                          {t('checkedIn')}
                        </Badge>
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        {record.services.map((serviceId) => {
                          const service = services.find(s => s.id === serviceId);
                          return service ? (
                            <Badge key={serviceId} variant="outline" className="text-xs">
                              {service.serviceName}
                            </Badge>
                          ) : null;
                        })}
                      </div>
                    </div>
                    <div className="text-right ml-4">
                      <div className="text-sm text-gray-600 mb-2">
                        {duration} min
                      </div>
                      <Button
                        onClick={() => handleCheckOut(record.id)}
                        variant="outline"
                        size="sm"
                      >
                        {t('checkOut')}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Completed */}
      <Card>
        <CardHeader>
          <CardTitle>Recently Completed (Today)</CardTitle>
        </CardHeader>
        <CardContent>
          {completedToday === 0 ? (
            <p className="text-center text-gray-500 py-8">No completed sessions yet today</p>
          ) : (
            <div className="space-y-3">
              {todayRecords
                .filter(r => r.status === 'checked-out')
                .sort((a, b) => {
                  const aTime = a.checkOutTime ? new Date(a.checkOutTime).getTime() : 0;
                  const bTime = b.checkOutTime ? new Date(b.checkOutTime).getTime() : 0;
                  return bTime - aTime;
                })
                .slice(0, 5)
                .map((record) => {
                  const duration = record.checkOutTime
                    ? Math.floor((new Date(record.checkOutTime).getTime() - new Date(record.checkInTime).getTime()) / 1000 / 60)
                    : 0;
                  return (
                    <div
                      key={record.id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div>
                            <div>{record.userName}</div>
                            <div className="text-sm text-gray-600">
                              {record.department} • PC: {record.pcNumber}
                            </div>
                          </div>
                          <Badge variant="secondary">
                            {t('checkedOut')}
                          </Badge>
                        </div>
                        <div className="flex gap-2 flex-wrap">
                          {record.services.map((serviceId) => {
                            const service = services.find(s => s.id === serviceId);
                            return service ? (
                              <Badge key={serviceId} variant="outline" className="text-xs">
                                {service.serviceName}
                              </Badge>
                            ) : null;
                          })}
                        </div>
                      </div>
                      <div className="text-right ml-4">
                        <div className="text-sm">{t('duration')}</div>
                        <div className="text-lg">{duration} min</div>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </CardContent>
      </Card>

      <UserAssignmentModal
        open={assignModalOpen}
        onClose={() => setAssignModalOpen(false)}
      />
    </div>
  );
}