import React, { useState, useMemo } from 'react';
import { Download, Filter } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Label } from './ui/label';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useLanguage } from '../contexts/LanguageContext';
import { useData } from '../contexts/DataContext';
import { toast } from 'sonner@2.0.3';
import * as XLSX from 'xlsx';

const COLORS = ['#3B82F6', '#10B981', '#8B5CF6', '#F59E0B', '#EF4444', '#06B6D4', '#EC4899', '#6366F1'];

export function UserStatistics() {
  const { t } = useLanguage();
  const { users, checkInRecords, services } = useData();
  const [selectedFaculty, setSelectedFaculty] = useState<string>('all');
  const [selectedDepartment, setSelectedDepartment] = useState<string>('all');
  const [selectedServiceType, setSelectedServiceType] = useState<string>('all');

  // Get unique faculties and departments
  const faculties = useMemo(() => ['all', ...Array.from(new Set(users.map(u => u.faculty)))], [users]);
  const departments = useMemo(() => ['all', ...Array.from(new Set(users.map(u => u.department)))], [users]);
  const serviceTypes = useMemo(() => ['all', ...Array.from(new Set(services.map(s => s.type)))], [services]);

  // Filter records
  const filteredRecords = useMemo(() => {
    return checkInRecords.filter(record => {
      if (selectedFaculty !== 'all' && record.faculty !== selectedFaculty) return false;
      if (selectedDepartment !== 'all' && record.department !== selectedDepartment) return false;
      if (selectedServiceType !== 'all') {
        const recordServices = record.services
          .map(sid => services.find(s => s.id === sid))
          .filter(Boolean);
        if (!recordServices.some(s => s?.type === selectedServiceType)) return false;
      }
      return true;
    });
  }, [checkInRecords, selectedFaculty, selectedDepartment, selectedServiceType, services]);

  // Users per Faculty
  const usersPerFaculty = useMemo(() => {
    const facultyCounts = filteredRecords.reduce((acc, record) => {
      acc[record.faculty] = (acc[record.faculty] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    return Object.entries(facultyCounts).map(([faculty, count]) => ({
      faculty,
      count,
    }));
  }, [filteredRecords]);

  // Users per Department
  const usersPerDepartment = useMemo(() => {
    const deptCounts = filteredRecords.reduce((acc, record) => {
      acc[record.department] = (acc[record.department] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    return Object.entries(deptCounts).map(([department, count]) => ({
      department,
      count,
    })).slice(0, 8); // Top 8 departments
  }, [filteredRecords]);

  // Service Usage Over Time (last 7 days)
  const serviceUsageOverTime = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return date.toISOString().split('T')[0];
    });

    return last7Days.map(date => {
      const dayRecords = filteredRecords.filter(r => {
        const recordDate = new Date(r.checkInTime).toISOString().split('T')[0];
        return recordDate === date;
      });
      
      return {
        date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        count: dayRecords.length,
      };
    });
  }, [filteredRecords]);

  // Export to Excel
  const handleExport = () => {
    try {
      const wb = XLSX.utils.book_new();

      // Summary Sheet
      const summary = [
        ['Metric', 'Value'],
        ['Total Records', filteredRecords.length],
        ['Total Users', new Set(filteredRecords.map(r => r.userId)).size],
        ['Total Services', filteredRecords.reduce((sum, r) => sum + r.services.length, 0)],
        ['Date Range', `${new Date().toLocaleDateString()}`],
        ['Faculty Filter', selectedFaculty],
        ['Department Filter', selectedDepartment],
        ['Service Type Filter', selectedServiceType],
      ];
      const summarySheet = XLSX.utils.aoa_to_sheet(summary);
      XLSX.utils.book_append_sheet(wb, summarySheet, 'Summary');

      // User Statistics Sheet
      const userStats = filteredRecords.map(record => ({
        'User ID': record.userId,
        'Full Name': record.userName,
        'Faculty': record.faculty,
        'Department': record.department,
        'Manager': record.managerName,
        'PC Number': record.pcNumber,
        'Entry Time': new Date(record.checkInTime).toLocaleString(),
        'Exit Time': record.checkOutTime ? new Date(record.checkOutTime).toLocaleString() : 'Still Active',
        'Duration (min)': record.checkOutTime
          ? Math.floor((new Date(record.checkOutTime).getTime() - new Date(record.checkInTime).getTime()) / 1000 / 60)
          : '-',
        'Services Count': record.services.length,
        'Status': record.status,
      }));
      const userStatsSheet = XLSX.utils.json_to_sheet(userStats);
      XLSX.utils.book_append_sheet(wb, userStatsSheet, 'User Statistics');

      // Faculty Distribution
      const facultySheet = XLSX.utils.json_to_sheet(usersPerFaculty);
      XLSX.utils.book_append_sheet(wb, facultySheet, 'Faculty Distribution');

      // Department Distribution
      const departmentSheet = XLSX.utils.json_to_sheet(usersPerDepartment);
      XLSX.utils.book_append_sheet(wb, departmentSheet, 'Department Distribution');

      // Service Usage Over Time
      const timeSeriesSheet = XLSX.utils.json_to_sheet(serviceUsageOverTime);
      XLSX.utils.book_append_sheet(wb, timeSeriesSheet, 'Usage Over Time');

      // Download
      XLSX.writeFile(wb, `User_Statistics_${new Date().toISOString().split('T')[0]}.xlsx`);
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
          <h1 className="text-3xl mb-2">{t('userStatistics')}</h1>
          <p className="text-gray-600">Comprehensive user activity and performance analytics</p>
        </div>
        <Button onClick={handleExport} size="lg" className="gap-2">
          <Download className="w-5 h-5" />
          {t('export')}
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            {t('filter')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label>{t('faculty')}</Label>
              <Select value={selectedFaculty} onValueChange={setSelectedFaculty}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {faculties.map(faculty => (
                    <SelectItem key={faculty} value={faculty}>
                      {faculty === 'all' ? 'All Faculties' : faculty}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>{t('department')}</Label>
              <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {departments.map(dept => (
                    <SelectItem key={dept} value={dept}>
                      {dept === 'all' ? 'All Departments' : dept}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Service Type</Label>
              <Select value={selectedServiceType} onValueChange={setSelectedServiceType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {serviceTypes.map(type => (
                    <SelectItem key={type} value={type}>
                      {type === 'all' ? 'All Types' : type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Total Records</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl">{filteredRecords.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Unique Users</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl">{new Set(filteredRecords.map(r => r.userId)).size}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Total Services</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl">{filteredRecords.reduce((sum, r) => sum + r.services.length, 0)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Avg Duration (min)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl">
              {Math.floor(
                filteredRecords
                  .filter(r => r.checkOutTime)
                  .reduce((sum, r) => {
                    const duration = (new Date(r.checkOutTime!).getTime() - new Date(r.checkInTime).getTime()) / 1000 / 60;
                    return sum + duration;
                  }, 0) / (filteredRecords.filter(r => r.checkOutTime).length || 1)
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Users per Faculty - Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle>{t('usersPerFaculty')}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={usersPerFaculty}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="faculty" tick={{ fontSize: 12 }} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#3B82F6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Users per Department - Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle>{t('usersPerDepartment')}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={usersPerDepartment}
                  dataKey="count"
                  nameKey="department"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={(entry) => entry.department}
                >
                  {usersPerDepartment.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Service Usage Over Time - Line Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>{t('serviceUsageOverTime')}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={serviceUsageOverTime}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#3B82F6"
                  strokeWidth={3}
                  dot={{ fill: '#3B82F6', r: 5 }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
