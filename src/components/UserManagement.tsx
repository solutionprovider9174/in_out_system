import React, { useState } from 'react';
import { Plus, Edit, Trash2, Search, UserCog } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { useLanguage } from '../contexts/LanguageContext';
import { useData, User } from '../contexts/DataContext';
import { ManagerAssignmentModal } from './ManagerAssignmentModal';
import { toast } from 'sonner@2.0.3';

export function UserManagement() {
  const { t } = useLanguage();
  const { users, faculties, departments, addUser, updateUser, deleteUser } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [managerAssignModalOpen, setManagerAssignModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [formData, setFormData] = useState<Partial<User>>({
    fullName: '',
    userId: '',
    phoneNumber: '',
    jobTitle: '',
    faculty: '',
    department: '',
    rfidCardId: '',
    status: 'Active',
  });

  const filteredUsers = users.filter(user =>
    user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.userId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (user?: User) => {
    if (user) {
      setEditingUser(user);
      setFormData(user);
    } else {
      setEditingUser(null);
      setFormData({
        fullName: '',
        userId: '',
        phoneNumber: '',
        jobTitle: '',
        faculty: '',
        department: '',
        rfidCardId: '',
        status: 'Active',
      });
    }
    setModalOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.fullName || !formData.userId || !formData.rfidCardId) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (editingUser) {
      updateUser(editingUser.id, formData);
      toast.success('User updated successfully!');
    } else {
      const newUser: User = {
        id: `user-${Date.now()}`,
        ...formData as User,
      };
      addUser(newUser);
      toast.success('User added successfully!');
    }

    setModalOpen(false);
    setEditingUser(null);
  };

  const handleDelete = (userId: string, userName: string) => {
    if (confirm(`Are you sure you want to delete ${userName}?`)) {
      deleteUser(userId);
      toast.success('User deleted successfully!');
    }
  };

  const handleAssignManager = (user: User) => {
    setSelectedUser(user);
    setManagerAssignModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl mb-2">{t('userManagement')}</h1>
          <p className="text-gray-600">Add, edit, and manage system users</p>
        </div>
        <Button onClick={() => handleOpenModal()} size="lg" className="gap-2">
          <Plus className="w-5 h-5" />
          {t('addUser')}
        </Button>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              placeholder="Search users by name, ID, or department..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Users ({filteredUsers.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-3">{t('fullName')}</th>
                  <th className="text-left p-3">{t('userId')}</th>
                  <th className="text-left p-3">{t('department')}</th>
                  <th className="text-left p-3">{t('jobTitle')}</th>
                  <th className="text-left p-3">{t('rfidCardId')}</th>
                  <th className="text-left p-3">{t('status')}</th>
                  <th className="text-right p-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="border-b hover:bg-gray-50">
                    <td className="p-3">{user.fullName}</td>
                    <td className="p-3">{user.userId}</td>
                    <td className="p-3">{user.department}</td>
                    <td className="p-3">{user.jobTitle}</td>
                    <td className="p-3">
                      <code className="text-xs bg-gray-100 px-2 py-1 rounded">{user.rfidCardId}</code>
                    </td>
                    <td className="p-3">
                      <Badge
                        variant={user.status === 'Active' ? 'default' : user.status === 'Pending' ? 'secondary' : 'destructive'}
                      >
                        {user.status}
                      </Badge>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          onClick={() => handleOpenModal(user)}
                          variant="ghost"
                          size="sm"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          onClick={() => handleDelete(user.id, user.fullName)}
                          variant="ghost"
                          size="sm"
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                        <Button
                          onClick={() => handleAssignManager(user)}
                          variant="ghost"
                          size="sm"
                          className="text-blue-600 hover:text-blue-700"
                        >
                          <UserCog className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Add/Edit Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingUser ? t('editUser') : t('addUser')}</DialogTitle>
          </DialogHeader>
          
          <div className="grid grid-cols-2 gap-4 py-4">
            <div>
              <Label htmlFor="fullName">{t('fullName')} *</Label>
              <Input
                id="fullName"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="userId">{t('userId')} *</Label>
              <Input
                id="userId"
                value={formData.userId}
                onChange={(e) => setFormData({ ...formData, userId: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="phoneNumber">{t('phoneNumber')}</Label>
              <Input
                id="phoneNumber"
                value={formData.phoneNumber}
                onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="jobTitle">{t('jobTitle')}</Label>
              <Input
                id="jobTitle"
                value={formData.jobTitle}
                onChange={(e) => setFormData({ ...formData, jobTitle: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="faculty">{t('faculty')}</Label>
              <Select
                value={formData.faculty}
                onValueChange={(value: any) => {
                  setFormData({ ...formData, faculty: value, department: '' }); // Reset department when faculty changes
                }}
              >
                <SelectTrigger id="faculty">
                  <SelectValue placeholder="Select Faculty" />
                </SelectTrigger>
                <SelectContent>
                  {faculties.filter(f => f.active).map(faculty => (
                    <SelectItem key={faculty.id} value={faculty.name}>{faculty.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="department">{t('department')}</Label>
              <Select
                value={formData.department}
                onValueChange={(value: any) => setFormData({ ...formData, department: value })}
                disabled={!formData.faculty}
              >
                <SelectTrigger id="department">
                  <SelectValue placeholder="Select Department" />
                </SelectTrigger>
                <SelectContent>
                  {departments
                    .filter(dept => {
                      const selectedFaculty = faculties.find(f => f.name === formData.faculty);
                      return dept.active && selectedFaculty && dept.facultyId === selectedFaculty.id;
                    })
                    .map(department => (
                      <SelectItem key={department.id} value={department.name}>{department.name}</SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="rfidCardId">{t('rfidCardId')} *</Label>
              <Input
                id="rfidCardId"
                value={formData.rfidCardId}
                onChange={(e) => setFormData({ ...formData, rfidCardId: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="status">{t('status')}</Label>
              <Select
                value={formData.status}
                onValueChange={(value: any) => setFormData({ ...formData, status: value })}
              >
                <SelectTrigger id="status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="Blocked">Blocked</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              {t('cancel')}
            </Button>
            <Button onClick={handleSubmit}>
              {t('save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Manager Assignment Modal */}
      <ManagerAssignmentModal
        open={managerAssignModalOpen}
        onOpenChange={setManagerAssignModalOpen}
        user={selectedUser}
      />
    </div>
  );
}