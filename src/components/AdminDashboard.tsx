import React from 'react';
import { Users, UserCog, Briefcase, Monitor, TrendingUp, Activity } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { useLanguage } from '../contexts/LanguageContext';
import { useData } from '../contexts/DataContext';

export function AdminDashboard() {
  const { t } = useLanguage();
  const { users, managers, services, pcs, checkInRecords, checkOutUser } = useData();

  const activeUsers = users.filter(u => u.status === 'Active').length;
  const activeManagers = managers.filter(m => m.status === 'Active').length;
  const activeServices = services.filter(s => s.active).length;
  const activePCs = pcs.filter(p => p.status !== 'Maintenance').length;
  const todayCheckIns = checkInRecords.filter(r => {
    const today = new Date();
    const recordDate = new Date(r.checkInTime);
    return recordDate.toDateString() === today.toDateString();
  }).length;
  const currentlyCheckedIn = checkInRecords.filter(r => r.status === 'checked-in').length;

  const handleCheckOut = (recordId: string) => {
    if (confirm('Are you sure you want to check out this user?')) {
      checkOutUser(recordId);
    }
  };

  const stats = [
    {
      title: t('totalUsers'),
      value: users.length,
      active: activeUsers,
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: t('totalManagers'),
      value: managers.length,
      active: activeManagers,
      icon: UserCog,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: t('activeServices'),
      value: services.length,
      active: activeServices,
      icon: Briefcase,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
    {
      title: t('activePCs'),
      value: pcs.length,
      active: activePCs,
      icon: Monitor,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
    },
    {
      title: "Today's Check-ins",
      value: todayCheckIns,
      icon: TrendingUp,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
    },
    {
      title: 'Currently Active',
      value: currentlyCheckedIn,
      icon: Activity,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
    },
  ];

  const activeCheckIns = checkInRecords.filter(r => r.status === 'checked-in');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl mb-2">{t('admin')} {t('dashboard')}</h1>
        <p className="text-gray-600">System overview and key performance indicators</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stats.map((stat, index) => (
          <Card key={index} className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm">{stat.title}</CardTitle>
              <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl mb-1">{stat.value}</div>
              {stat.active !== undefined && (
                <p className="text-sm text-gray-600">
                  {stat.active} active
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Currently Active Users */}
      {activeCheckIns.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Currently Active Users ({activeCheckIns.length})</CardTitle>
          </CardHeader>
          <CardContent>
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
                            {record.department} • Manager: {record.managerName} • PC: {record.pcNumber}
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
          </CardContent>
        </Card>
      )}

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {checkInRecords
              .slice()
              .sort((a, b) => new Date(b.checkInTime).getTime() - new Date(a.checkInTime).getTime())
              .slice(0, 5)
              .map((record) => (
                <div
                  key={record.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex-1">
                    <div>{record.userName}</div>
                    <div className="text-sm text-gray-600">
                      {record.department} • PC: {record.pcNumber}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm">
                      {new Date(record.checkInTime).toLocaleTimeString()}
                    </div>
                    <div className={`text-xs ${record.status === 'checked-in' ? 'text-green-600' : 'text-gray-600'}`}>
                      {record.status === 'checked-in' ? t('checkedIn') : t('checkedOut')}
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}