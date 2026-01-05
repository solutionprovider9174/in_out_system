import React, { useState } from 'react';
import { Plus, Edit, Trash2, Search, Monitor } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { useLanguage } from '../contexts/LanguageContext';
import { useData, PC } from '../contexts/DataContext';
import { toast } from 'sonner@2.0.3';

export function PCManagement() {
  const { t } = useLanguage();
  const { pcs, addPC, updatePC, deletePC } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPC, setEditingPC] = useState<PC | null>(null);
  const [formData, setFormData] = useState<Partial<PC>>({
    deviceNumber: '',
    location: '',
    status: 'Available',
  });

  const filteredPCs = pcs.filter(pc =>
    pc.deviceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pc.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (pc?: PC) => {
    if (pc) {
      setEditingPC(pc);
      setFormData({ deviceNumber: pc.deviceNumber, location: pc.location, status: pc.status });
    } else {
      setEditingPC(null);
      setFormData({
        deviceNumber: '',
        location: '',
        status: 'Available',
      });
    }
    setModalOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.deviceNumber || !formData.location) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (editingPC) {
      updatePC(editingPC.id, formData);
      toast.success('PC updated successfully!');
    } else {
      const newPC: PC = {
        id: `pc-${Date.now()}`,
        ...formData as PC,
      };
      addPC(newPC);
      toast.success('PC added successfully!');
    }

    setModalOpen(false);
    setEditingPC(null);
  };

  const handleDelete = (pcId: string, deviceNumber: string) => {
    if (confirm(`Are you sure you want to delete ${deviceNumber}?`)) {
      deletePC(pcId);
      toast.success('PC deleted successfully!');
    }
  };

  const statusCounts = {
    available: pcs.filter(p => p.status === 'Available').length,
    inUse: pcs.filter(p => p.status === 'In Use').length,
    maintenance: pcs.filter(p => p.status === 'Maintenance').length,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl mb-2">{t('pcManagement')}</h1>
          <p className="text-gray-600">Add, edit, and manage PC/laptop inventory</p>
        </div>
        <Button onClick={() => handleOpenModal()} size="lg" className="gap-2">
          <Plus className="w-5 h-5" />
          {t('addPC')}
        </Button>
      </div>

      {/* Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">{t('available')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-green-600">{statusCounts.available}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">{t('inUse')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-blue-600">{statusCounts.inUse}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">{t('maintenance')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-orange-600">{statusCounts.maintenance}</div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              placeholder="Search PCs by device number or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* PCs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPCs.map((pc) => (
          <Card
            key={pc.id}
            className={`hover:shadow-lg transition-shadow ${
              pc.status === 'Available' ? 'border-green-200' : 
              pc.status === 'In Use' ? 'border-blue-200' : 
              'border-orange-200'
            }`}
          >
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <Monitor className={`w-5 h-5 ${
                    pc.status === 'Available' ? 'text-green-600' : 
                    pc.status === 'In Use' ? 'text-blue-600' : 
                    'text-orange-600'
                  }`} />
                  <CardTitle>{pc.deviceNumber}</CardTitle>
                </div>
                <Badge
                  variant={
                    pc.status === 'Available' ? 'default' : 
                    pc.status === 'In Use' ? 'secondary' : 
                    'destructive'
                  }
                  className={
                    pc.status === 'Available' ? 'bg-green-100 text-green-800' : 
                    pc.status === 'In Use' ? 'bg-blue-100 text-blue-800' : 
                    ''
                  }
                >
                  {pc.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <div className="text-sm text-gray-600 mb-1">{t('location')}</div>
                  <p className="text-sm">{pc.location}</p>
                </div>
                {pc.assignedUser && (
                  <div>
                    <div className="text-sm text-gray-600 mb-1">Assigned User</div>
                    <p className="text-sm">{pc.assignedUser}</p>
                  </div>
                )}
                {pc.assignedServices && pc.assignedServices.length > 0 && (
                  <div>
                    <div className="text-sm text-gray-600 mb-1">Services</div>
                    <div className="text-sm">{pc.assignedServices.length} active</div>
                  </div>
                )}
                <div className="flex gap-2 pt-2">
                  <Button
                    onClick={() => handleOpenModal(pc)}
                    variant="outline"
                    size="sm"
                    className="flex-1"
                  >
                    <Edit className="w-4 h-4 mr-1" />
                    {t('edit')}
                  </Button>
                  <Button
                    onClick={() => handleDelete(pc.id, pc.deviceNumber)}
                    variant="outline"
                    size="sm"
                    className="text-red-600 hover:text-red-700"
                    disabled={pc.status === 'In Use'}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Add/Edit Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingPC ? 'Edit PC' : t('addPC')}</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="deviceNumber">{t('deviceNumber')} *</Label>
              <Input
                id="deviceNumber"
                value={formData.deviceNumber}
                onChange={(e) => setFormData({ ...formData, deviceNumber: e.target.value })}
                placeholder="e.g., PC-001"
              />
            </div>
            <div>
              <Label htmlFor="location">{t('location')} *</Label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="e.g., Lab A - Station 1"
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
                  <SelectItem value="Available">{t('available')}</SelectItem>
                  <SelectItem value="In Use">{t('inUse')}</SelectItem>
                  <SelectItem value="Maintenance">{t('maintenance')}</SelectItem>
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
