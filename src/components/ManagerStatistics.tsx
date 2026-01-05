import React, { useMemo } from 'react';
import { Download } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useLanguage } from '../contexts/LanguageContext';
import { useData } from '../contexts/DataContext';
import { toast } from 'sonner@2.0.3';
import * as XLSX from 'xlsx';

const COLORS = ['#3B82F6', '#10B981', '#8B5CF6', '#F59E0B', '#EF4444', '#06B6D4', '#EC4899', '#6366F1'];

export function ManagerStatistics() {
  const { t } = useLanguage();
  const { managers, checkInRecords, services } = useData();

  // Services per Manager
  const servicesPerManager = useMemo(() => {
    const managerCounts = checkInRecords.reduce((acc, record) => {
      acc[record.managerName] = (acc[record.managerName] || 0) + record.services.length;
      return acc;
    }, {} as Record<string, number>);
    
    return Object.entries(managerCounts).map(([manager, count]) => ({
      manager: manager.split(' ').slice(-1)[0], // Last name for better display
      fullName: manager,
      count,
    }));
  }, [checkInRecords]);

  // Manager Performance Over Time (last 7 days)
  const managerPerformance = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return date.toISOString().split('T')[0];
    });

    return last7Days.map(date => {
      const dayRecords = checkInRecords.filter(r => {
        const recordDate = new Date(r.checkInTime).toISOString().split('T')[0];
        return recordDate === date;
      });
      
      const managerData: Record<string, number> = {};
      managers.forEach(manager => {
        const managerRecords = dayRecords.filter(r => r.managerName === manager.fullName);
        managerData[manager.fullName.split(' ').slice(-1)[0]] = managerRecords.length;
      });
      
      return {
        date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        ...managerData,
      };
    });
  }, [checkInRecords, managers]);

  // Service Type Distribution
  const serviceTypeDistribution = useMemo(() => {
    const typeCounts = checkInRecords.reduce((acc, record) => {
      record.services.forEach(serviceId => {
        const service = services.find(s => s.id === serviceId);
        if (service) {
          acc[service.type] = (acc[service.type] || 0) + 1;
        }
      });
      return acc;
    }, {} as Record<string, number>);
    
    return Object.entries(typeCounts).map(([type, count]) => ({
      type,
      count,
    }));
  }, [checkInRecords, services]);

  // Manager detailed stats
  const managerStats = useMemo(() => {
    return managers.map(manager => {
      const managerRecords = checkInRecords.filter(r => r.managerName === manager.fullName);
      const completedRecords = managerRecords.filter(r => r.status === 'checked-out');
      const avgDuration = completedRecords.length > 0
        ? Math.floor(
            completedRecords.reduce((sum, r) => {
              const duration = (new Date(r.checkOutTime!).getTime() - new Date(r.checkInTime).getTime()) / 1000 / 60;
              return sum + duration;
            }, 0) / completedRecords.length
          )
        : 0;
      
      return {
        manager: manager.fullName,
        usersHandled: new Set(managerRecords.map(r => r.userId)).size,
        totalSessions: managerRecords.length,
        completed: completedRecords.length,
        active: managerRecords.filter(r => r.status === 'checked-in').length,
        completionRate: managerRecords.length > 0 ? Math.round((completedRecords.length / managerRecords.length) * 100) : 0,
        avgDuration,
      };
    });
  }, [managers, checkInRecords]);

  // Export to Excel
  const handleExport = () => {
    try {
      const wb = XLSX.utils.book_new();

      // Summary Sheet
      const summary = [
        ['Metric', 'Value'],
        ['Total Managers', managers.length],
        ['Total Sessions', checkInRecords.length],
        ['Total Users Served', new Set(checkInRecords.map(r => r.userId)).size],
        ['Date', new Date().toLocaleDateString()],
      ];
      const summarySheet = XLSX.utils.aoa_to_sheet(summary);
      XLSX.utils.book_append_sheet(wb, summarySheet, 'Summary');

      // Manager Performance Sheet
      const performanceSheet = XLSX.utils.json_to_sheet(managerStats);
      XLSX.utils.book_append_sheet(wb, performanceSheet, 'Manager Performance');

      // Services per Manager
      const servicesSheet = XLSX.utils.json_to_sheet(
        servicesPerManager.map(m => ({ Manager: m.fullName, 'Services Handled': m.count }))
      );
      XLSX.utils.book_append_sheet(wb, servicesSheet, 'Services per Manager');

      // Service Type Distribution
      const serviceTypeSheet = XLSX.utils.json_to_sheet(serviceTypeDistribution);
      XLSX.utils.book_append_sheet(wb, serviceTypeSheet, 'Service Type Distribution');

      // Download
      XLSX.writeFile(wb, `Manager_Statistics_${new Date().toISOString().split('T')[0]}.xlsx`);
      toast.success('Excel file downloaded successfully!');
    } catch (error) {
      toast.error('Failed to export Excel file');
      console.error(error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl mb-2">{t('managerStatistics')}</h1>
          <p className="text-gray-600">Manager performance metrics and analytics</p>
        </div>
        <Button onClick={handleExport} size="lg" className="gap-2">
          <Download className="w-5 h-5" />
          {t('export')}
        </Button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Total Managers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl">{managers.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Total Sessions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl">{checkInRecords.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Unique Users Served</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl">{new Set(checkInRecords.map(r => r.userId)).size}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Avg Completion Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl">
              {Math.round(
                (managerStats.reduce((sum, m) => sum + m.completionRate, 0) / (managerStats.length || 1))
              )}%
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Manager Performance Table */}
      <Card>
        <CardHeader>
          <CardTitle>Manager Performance Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-3">Manager</th>
                  <th className="text-right p-3">Users Handled</th>
                  <th className="text-right p-3">Total Sessions</th>
                  <th className="text-right p-3">Completed</th>
                  <th className="text-right p-3">Active</th>
                  <th className="text-right p-3">Completion Rate</th>
                  <th className="text-right p-3">Avg Duration (min)</th>
                </tr>
              </thead>
              <tbody>
                {managerStats.map((stat, i) => (
                  <tr key={i} className="border-b hover:bg-gray-50">
                    <td className="p-3">{stat.manager}</td>
                    <td className="text-right p-3">{stat.usersHandled}</td>
                    <td className="text-right p-3">{stat.totalSessions}</td>
                    <td className="text-right p-3">{stat.completed}</td>
                    <td className="text-right p-3">{stat.active}</td>
                    <td className="text-right p-3">{stat.completionRate}%</td>
                    <td className="text-right p-3">{stat.avgDuration}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Services per Manager - Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle>{t('servicesPerManager')}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={servicesPerManager}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="manager" tick={{ fontSize: 12 }} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#10B981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Service Type Distribution - Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle>{t('serviceTypeDistribution')}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={serviceTypeDistribution}
                  dataKey="count"
                  nameKey="type"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={(entry) => entry.type}
                >
                  {serviceTypeDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Manager Performance Trend - Line Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>{t('managerPerformance')}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={managerPerformance}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                {managers.map((manager, index) => {
                  const lastName = manager.fullName.split(' ').slice(-1)[0];
                  return (
                    <Line
                      key={manager.id}
                      type="monotone"
                      dataKey={lastName}
                      stroke={COLORS[index % COLORS.length]}
                      strokeWidth={2}
                      dot={{ r: 4 }}
                    />
                  );
                })}
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
