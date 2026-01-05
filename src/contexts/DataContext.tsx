import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';

// Types
export interface User {
  id: string;
  fullName: string;
  userId: string;
  phoneNumber: string;
  jobTitle: string;
  faculty: string;
  department: string;
  rfidCardId: string;
  status: 'Active' | 'Pending' | 'Blocked';
  assignedManagerId?: string; // Add manager assignment
  assignedManagerName?: string;
}

export interface Manager {
  id: string;
  fullName: string;
  userId: string;
  phoneNumber: string;
  jobTitle: string;
  status: 'Active' | 'Inactive';
}

export interface Service {
  id: string;
  serviceName: string;
  serviceCode: string;
  description: string;
  type: string;
  active: boolean;
}

export interface PC {
  id: string;
  deviceNumber: string;
  location: string;
  status: 'Available' | 'In Use' | 'Maintenance';
  assignedUser?: string;
  assignedServices?: string[];
}

export interface Faculty {
  id: string;
  name: string;
  code: string;
  active: boolean;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  facultyId: string;
  active: boolean;
}

export interface CheckInRecord {
  id: string;
  userId: string;
  userName: string;
  faculty: string;
  department: string;
  managerId: string;
  managerName: string;
  services: string[];
  pcNumber: string;
  checkInTime: Date;
  checkOutTime?: Date;
  status: 'checked-in' | 'checked-out';
}

interface DataContextType {
  users: User[];
  managers: Manager[];
  services: Service[];
  pcs: PC[];
  faculties: Faculty[];
  departments: Department[];
  checkInRecords: CheckInRecord[];
  addUser: (user: User) => void;
  updateUser: (id: string, user: Partial<User>) => void;
  deleteUser: (id: string) => void;
  addManager: (manager: Manager) => void;
  updateManager: (id: string, manager: Partial<Manager>) => void;
  deleteManager: (id: string) => void;
  addService: (service: Service) => void;
  updateService: (id: string, service: Partial<Service>) => void;
  deleteService: (id: string) => void;
  addPC: (pc: PC) => void;
  updatePC: (id: string, pc: Partial<PC>) => void;
  deletePC: (id: string) => void;
  addFaculty: (faculty: Faculty) => void;
  updateFaculty: (id: string, faculty: Partial<Faculty>) => void;
  deleteFaculty: (id: string) => void;
  addDepartment: (department: Department) => void;
  updateDepartment: (id: string, department: Partial<Department>) => void;
  deleteDepartment: (id: string) => void;
  checkInUser: (record: Omit<CheckInRecord, 'id' | 'checkInTime' | 'status'>) => void;
  checkOutUser: (recordId: string) => void;
  getActiveCheckIns: () => CheckInRecord[];
  getUserById: (id: string) => User | undefined;
  getManagerById: (id: string) => Manager | undefined;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

// Mock Data
const mockUsers: User[] = [
  { id: '1', fullName: 'John Smith', userId: 'U001', phoneNumber: '+1234567890', jobTitle: 'Research Assistant', faculty: 'Engineering', department: 'Computer Science', rfidCardId: 'RFID001', status: 'Active' },
  { id: '2', fullName: 'Emma Johnson', userId: 'U002', phoneNumber: '+1234567891', jobTitle: 'Lab Technician', faculty: 'Engineering', department: 'Electrical Engineering', rfidCardId: 'RFID002', status: 'Active' },
  { id: '3', fullName: 'Michael Chen', userId: 'U003', phoneNumber: '+1234567892', jobTitle: 'Data Analyst', faculty: 'Science', department: 'Data Science', rfidCardId: 'RFID003', status: 'Active' },
  { id: '4', fullName: 'Sarah Williams', userId: 'U004', phoneNumber: '+1234567893', jobTitle: 'Research Fellow', faculty: 'Medicine', department: 'Biochemistry', rfidCardId: 'RFID004', status: 'Active' },
  { id: '5', fullName: 'David Lee', userId: 'U005', phoneNumber: '+1234567894', jobTitle: 'Assistant', faculty: 'Engineering', department: 'Mechanical Engineering', rfidCardId: 'RFID005', status: 'Active' },
  { id: '6', fullName: 'Lisa Wang', userId: 'U006', phoneNumber: '+1234567895', jobTitle: 'Researcher', faculty: 'Science', department: 'Physics', rfidCardId: 'RFID006', status: 'Active' },
  { id: '7', fullName: 'James Brown', userId: 'U007', phoneNumber: '+1234567896', jobTitle: 'Technician', faculty: 'Engineering', department: 'Computer Science', rfidCardId: 'RFID007', status: 'Pending' },
  { id: '8', fullName: 'Anna Martinez', userId: 'U008', phoneNumber: '+1234567897', jobTitle: 'Analyst', faculty: 'Business', department: 'Analytics', rfidCardId: 'RFID008', status: 'Active' },
];

const mockManagers: Manager[] = [
  { id: '1', fullName: 'Dr. Robert Johnson', userId: 'M001', phoneNumber: '+1234560001', jobTitle: 'Senior Manager', status: 'Active' },
  { id: '2', fullName: 'Prof. Maria Garcia', userId: 'M002', phoneNumber: '+1234560002', jobTitle: 'Department Head', status: 'Active' },
  { id: '3', fullName: 'Dr. Thomas Anderson', userId: 'M003', phoneNumber: '+1234560003', jobTitle: 'Lab Supervisor', status: 'Active' },
];

const mockServices: Service[] = [
  { id: '1', serviceName: 'Report', serviceCode: 'SRV001', description: 'Generate and submit reports', type: 'Documentation', active: true },
  { id: '2', serviceName: 'Re-report', serviceCode: 'SRV002', description: 'Revise and resubmit reports', type: 'Documentation', active: true },
  { id: '3', serviceName: 'Mail Confirm', serviceCode: 'SRV003', description: 'Email confirmation tasks', type: 'Communication', active: true },
  { id: '4', serviceName: 'Revision', serviceCode: 'SRV004', description: 'Document revision work', type: 'Documentation', active: true },
  { id: '5', serviceName: 'Data Entry', serviceCode: 'SRV005', description: 'Data input and verification', type: 'Data Processing', active: true },
  { id: '6', serviceName: 'Analysis', serviceCode: 'SRV006', description: 'Data analysis tasks', type: 'Data Processing', active: true },
  { id: '7', serviceName: 'Review', serviceCode: 'SRV007', description: 'Content review and approval', type: 'Quality Control', active: true },
];

const mockPCs: PC[] = [
  { id: '1', deviceNumber: 'PC-001', location: 'Lab A - Station 1', status: 'Available' },
  { id: '2', deviceNumber: 'PC-002', location: 'Lab A - Station 2', status: 'Available' },
  { id: '3', deviceNumber: 'PC-003', location: 'Lab A - Station 3', status: 'Available' },
  { id: '4', deviceNumber: 'PC-004', location: 'Lab B - Station 1', status: 'Available' },
  { id: '5', deviceNumber: 'PC-005', location: 'Lab B - Station 2', status: 'Available' },
  { id: '6', deviceNumber: 'PC-006', location: 'Lab C - Station 1', status: 'Available' },
  { id: '7', deviceNumber: 'PC-007', location: 'Lab C - Station 2', status: 'Maintenance' },
  { id: '8', deviceNumber: 'PC-008', location: 'Lab D - Station 1', status: 'Available' },
];

const mockFaculties: Faculty[] = [
  { id: '1', name: 'Engineering', code: 'ENG', active: true },
  { id: '2', name: 'Science', code: 'SCI', active: true },
  { id: '3', name: 'Medicine', code: 'MED', active: true },
  { id: '4', name: 'Business', code: 'BUS', active: true },
];

const mockDepartments: Department[] = [
  { id: '1', name: 'Computer Science', code: 'CS', facultyId: '1', active: true },
  { id: '2', name: 'Electrical Engineering', code: 'EE', facultyId: '1', active: true },
  { id: '3', name: 'Data Science', code: 'DS', facultyId: '2', active: true },
  { id: '4', name: 'Biochemistry', code: 'BC', facultyId: '3', active: true },
  { id: '5', name: 'Analytics', code: 'AN', facultyId: '4', active: true },
  { id: '6', name: 'Mechanical Engineering', code: 'ME', facultyId: '1', active: true },
  { id: '7', name: 'Physics', code: 'PH', facultyId: '2', active: true },
];

export function DataProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [managers, setManagers] = useState<Manager[]>(mockManagers);
  const [services, setServices] = useState<Service[]>(mockServices);
  const [pcs, setPcs] = useState<PC[]>(mockPCs);
  const [faculties, setFaculties] = useState<Faculty[]>(mockFaculties);
  const [departments, setDepartments] = useState<Department[]>(mockDepartments);
  const [checkInRecords, setCheckInRecords] = useState<CheckInRecord[]>([]);

  // Generate some initial check-in records for statistics
  useEffect(() => {
    const initialRecords: CheckInRecord[] = [];
    const today = new Date();
    const initialUsers = mockUsers;
    const initialManagers = mockManagers;
    const initialServices = mockServices;
    const initialPCs = mockPCs;
    
    // Create some checked-in users
    for (let i = 0; i < 5; i++) {
      const user = initialUsers[i];
      const manager = initialManagers[i % initialManagers.length];
      const checkInTime = new Date(today);
      checkInTime.setHours(8 + i, 0, 0);
      
      initialRecords.push({
        id: `rec-${i + 1}`,
        userId: user.id,
        userName: user.fullName,
        faculty: user.faculty,
        department: user.department,
        managerId: manager.id,
        managerName: manager.fullName,
        services: [initialServices[i % initialServices.length].id, initialServices[(i + 1) % initialServices.length].id],
        pcNumber: initialPCs[i].deviceNumber,
        checkInTime,
        status: 'checked-in',
      });
      
      // Update PC status
      setPcs(prev => prev.map(pc => 
        pc.deviceNumber === initialPCs[i].deviceNumber 
          ? { ...pc, status: 'In Use' as const, assignedUser: user.fullName }
          : pc
      ));
    }
    
    // Create some checked-out users from yesterday
    for (let i = 0; i < 3; i++) {
      const user = initialUsers[i + 5];
      const manager = initialManagers[i % initialManagers.length];
      const checkInTime = new Date(today);
      checkInTime.setDate(checkInTime.getDate() - 1);
      checkInTime.setHours(9 + i, 0, 0);
      
      const checkOutTime = new Date(checkInTime);
      checkOutTime.setHours(checkOutTime.getHours() + 6);
      
      initialRecords.push({
        id: `rec-${i + 6}`,
        userId: user.id,
        userName: user.fullName,
        faculty: user.faculty,
        department: user.department,
        managerId: manager.id,
        managerName: manager.fullName,
        services: [initialServices[i % initialServices.length].id],
        pcNumber: initialPCs[i + 5].deviceNumber,
        checkInTime,
        checkOutTime,
        status: 'checked-out',
      });
    }
    
    setCheckInRecords(initialRecords);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addUser = (user: User) => setUsers(prev => [...prev, user]);
  const updateUser = (id: string, user: Partial<User>) => 
    setUsers(prev => prev.map(u => u.id === id ? { ...u, ...user } : u));
  const deleteUser = (id: string) => setUsers(prev => prev.filter(u => u.id !== id));

  const addManager = (manager: Manager) => setManagers(prev => [...prev, manager]);
  const updateManager = (id: string, manager: Partial<Manager>) => 
    setManagers(prev => prev.map(m => m.id === id ? { ...m, ...manager } : m));
  const deleteManager = (id: string) => setManagers(prev => prev.filter(m => m.id !== id));

  const addService = (service: Service) => setServices(prev => [...prev, service]);
  const updateService = (id: string, service: Partial<Service>) => 
    setServices(prev => prev.map(s => s.id === id ? { ...s, ...service } : s));
  const deleteService = (id: string) => setServices(prev => prev.filter(s => s.id !== id));

  const addPC = (pc: PC) => setPcs(prev => [...prev, pc]);
  const updatePC = (id: string, pc: Partial<PC>) => 
    setPcs(prev => prev.map(p => p.id === id ? { ...p, ...pc } : p));
  const deletePC = (id: string) => setPcs(prev => prev.filter(p => p.id !== id));

  const addFaculty = (faculty: Faculty) => setFaculties(prev => [...prev, faculty]);
  const updateFaculty = (id: string, faculty: Partial<Faculty>) => 
    setFaculties(prev => prev.map(f => f.id === id ? { ...f, ...faculty } : f));
  const deleteFaculty = (id: string) => setFaculties(prev => prev.filter(f => f.id !== id));

  const addDepartment = (department: Department) => setDepartments(prev => [...prev, department]);
  const updateDepartment = (id: string, department: Partial<Department>) => 
    setDepartments(prev => prev.map(d => d.id === id ? { ...d, ...department } : d));
  const deleteDepartment = (id: string) => setDepartments(prev => prev.filter(d => d.id !== id));

  const checkInUser = (record: Omit<CheckInRecord, 'id' | 'checkInTime' | 'status'>) => {
    const newRecord: CheckInRecord = {
      ...record,
      id: `rec-${Date.now()}`,
      checkInTime: new Date(),
      status: 'checked-in',
    };
    setCheckInRecords(prev => [...prev, newRecord]);
    
    // Update PC status
    setPcs(prev => prev.map(pc => 
      pc.deviceNumber === record.pcNumber 
        ? { ...pc, status: 'In Use' as const, assignedUser: record.userName, assignedServices: record.services }
        : pc
    ));
  };

  const checkOutUser = (recordId: string) => {
    setCheckInRecords(prev => prev.map(rec => 
      rec.id === recordId 
        ? { ...rec, checkOutTime: new Date(), status: 'checked-out' as const }
        : rec
    ));
    
    // Update PC status
    const record = checkInRecords.find(r => r.id === recordId);
    if (record) {
      setPcs(prev => prev.map(pc => 
        pc.deviceNumber === record.pcNumber 
          ? { ...pc, status: 'Available' as const, assignedUser: undefined, assignedServices: undefined }
          : pc
      ));
    }
  };

  const getActiveCheckIns = () => checkInRecords.filter(rec => rec.status === 'checked-in');

  const getUserById = (id: string) => users.find(u => u.id === id);
  const getManagerById = (id: string) => managers.find(m => m.id === id);

  return (
    <DataContext.Provider value={{
      users,
      managers,
      services,
      pcs,
      faculties,
      departments,
      checkInRecords,
      addUser,
      updateUser,
      deleteUser,
      addManager,
      updateManager,
      deleteManager,
      addService,
      updateService,
      deleteService,
      addPC,
      updatePC,
      deletePC,
      addFaculty,
      updateFaculty,
      deleteFaculty,
      addDepartment,
      updateDepartment,
      deleteDepartment,
      checkInUser,
      checkOutUser,
      getActiveCheckIns,
      getUserById,
      getManagerById,
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within DataProvider');
  }
  return context;
}