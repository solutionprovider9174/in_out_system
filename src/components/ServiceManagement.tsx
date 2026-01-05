import React, { useState } from 'react';
import { Plus, Edit, Trash2, Search } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Switch } from './ui/switch';
import { useLanguage } from '../contexts/LanguageContext';
import { useData, Service } from '../contexts/DataContext';
import { toast } from 'sonner@2.0.3';

export function ServiceManagement() {
  const { t } = useLanguage();
  const { services, addService, updateService, deleteService } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [formData, setFormData] = useState<Partial<Service>>({
    serviceName: '',
    serviceCode: '',
    description: '',
    type: '',
    active: true,
  });

  const filteredServices = services.filter(service =>
    service.serviceName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    service.serviceCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
    service.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (service?: Service) => {
    if (service) {
      setEditingService(service);
      setFormData(service);
    } else {
      setEditingService(null);
      setFormData({
        serviceName: '',
        serviceCode: '',
        description: '',
        type: '',
        active: true,
      });
    }
    setModalOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.serviceName || !formData.serviceCode) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (editingService) {
      updateService(editingService.id, formData);
      toast.success('Service updated successfully!');
    } else {
      const newService: Service = {
        id: `service-${Date.now()}`,
        ...formData as Service,
      };
      addService(newService);
      toast.success('Service added successfully!');
    }

    setModalOpen(false);
    setEditingService(null);
  };

  const handleDelete = (serviceId: string, serviceName: string) => {
    if (confirm(`Are you sure you want to delete ${serviceName}?`)) {
      deleteService(serviceId);
      toast.success('Service deleted successfully!');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl mb-2">{t('serviceManagement')}</h1>
          <p className="text-gray-600">Add, edit, and manage available services</p>
        </div>
        <Button onClick={() => handleOpenModal()} size="lg" className="gap-2">
          <Plus className="w-5 h-5" />
          {t('addService')}
        </Button>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              placeholder="Search services by name, code, or type..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredServices.map((service) => (
          <Card key={service.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="mb-1">{service.serviceName}</CardTitle>
                  <code className="text-xs text-gray-500">{service.serviceCode}</code>
                </div>
                <Badge variant={service.active ? 'default' : 'secondary'}>
                  {service.active ? 'Active' : 'Inactive'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <div className="text-sm text-gray-600 mb-1">{t('type')}</div>
                  <Badge variant="outline">{service.type}</Badge>
                </div>
                <div>
                  <div className="text-sm text-gray-600 mb-1">{t('description')}</div>
                  <p className="text-sm">{service.description}</p>
                </div>
                <div className="flex gap-2 pt-2">
                  <Button
                    onClick={() => handleOpenModal(service)}
                    variant="outline"
                    size="sm"
                    className="flex-1"
                  >
                    <Edit className="w-4 h-4 mr-1" />
                    {t('edit')}
                  </Button>
                  <Button
                    onClick={() => handleDelete(service.id, service.serviceName)}
                    variant="outline"
                    size="sm"
                    className="text-red-600 hover:text-red-700"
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
            <DialogTitle>{editingService ? 'Edit Service' : t('addService')}</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="serviceName">{t('serviceName')} *</Label>
              <Input
                id="serviceName"
                value={formData.serviceName}
                onChange={(e) => setFormData({ ...formData, serviceName: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="serviceCode">{t('serviceCode')} *</Label>
              <Input
                id="serviceCode"
                value={formData.serviceCode}
                onChange={(e) => setFormData({ ...formData, serviceCode: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="type">{t('type')}</Label>
              <Input
                id="type"
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                placeholder="e.g., Documentation, Data Processing, Quality Control"
              />
            </div>
            <div>
              <Label htmlFor="description">{t('description')}</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="active">Active Status</Label>
              <Switch
                id="active"
                checked={formData.active}
                onCheckedChange={(checked) => setFormData({ ...formData, active: checked })}
              />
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
