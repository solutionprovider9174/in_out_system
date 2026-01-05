import React, { useState } from 'react';
import { Plus, Edit, Trash2, Search } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { useLanguage } from '../contexts/LanguageContext';
import { useData, Manager } from '../contexts/DataContext';
import { toast } from 'sonner@2.0.3';

export function ManagerManagement() {
  const { t } = useLanguage();
  const { managers, addManager, updateManager, deleteManager } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingManager, setEditingManager] = useState<Manager | null>(null);
  const [formData, setFormData] = useState<Partial<Manager>>({
    fullName: '',
    userId: '',
    phoneNumber: '',
    jobTitle: '',
    status: 'Active',
  });

  const filteredManagers = managers.filter(manager =>
    manager.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    manager.userId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (manager?: Manager) => {
    if (manager) {
      setEditingManager(manager);
      setFormData(manager);
    } else {
      setEditingManager(null);
      setFormData({
        fullName: '',
        userId: '',
        phoneNumber: '',
        jobTitle: '',
        status: 'Active',
      });
    }
    setModalOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.fullName || !formData.userId) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (editingManager) {
      updateManager(editingManager.id, formData);
      toast.success('Manager updated successfully!');
    } else {
      const newManager: Manager = {
        id: `manager-${Date.now()}`,
        ...formData as Manager,
      };
      addManager(newManager);
      toast.success('Manager added successfully!');
    }

    setModalOpen(false);
    setEditingManager(null);
  };

  const handleDelete = (managerId: string, managerName: string) => {
    if (confirm(`Are you sure you want to delete ${managerName}?`)) {
      deleteManager(managerId);
      toast.success('Manager deleted successfully!');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl mb-2">{t('managerManagement')}</h1>
          <p className="text-gray-600">Add, edit, and manage system managers</p>
        </div>
        <Button onClick={() => handleOpenModal()} size="lg" className="gap-2">
          <Plus className="w-5 h-5" />
          {t('addManager')}
        </Button>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              placeholder="Search managers by name or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Managers Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Managers ({filteredManagers.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-3">{t('fullName')}</th>
                  <th className="text-left p-3">{t('userId')}</th>
                  <th className="text-left p-3">{t('phoneNumber')}</th>
                  <th className="text-left p-3">{t('jobTitle')}</th>
                  <th className="text-left p-3">{t('status')}</th>
                  <th className="text-right p-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredManagers.map((manager) => (
                  <tr key={manager.id} className="border-b hover:bg-gray-50">
                    <td className="p-3">{manager.fullName}</td>
                    <td className="p-3">{manager.userId}</td>
                    <td className="p-3">{manager.phoneNumber}</td>
                    <td className="p-3">{manager.jobTitle}</td>
                    <td className="p-3">
                      <Badge variant={manager.status === 'Active' ? 'default' : 'secondary'}>
                        {manager.status}
                      </Badge>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          onClick={() => handleOpenModal(manager)}
                          variant="ghost"
                          size="sm"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          onClick={() => handleDelete(manager.id, manager.fullName)}
                          variant="ghost"
                          size="sm"
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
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
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingManager ? 'Edit Manager' : t('addManager')}</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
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
                  <SelectItem value="Inactive">Inactive</SelectItem>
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
    </div>
  );
}
