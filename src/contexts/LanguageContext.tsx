import React, { createContext, useContext, useState, ReactNode } from 'react';

type Language = 'en' | 'zh';

interface Translations {
  [key: string]: {
    en: string;
    zh: string;
  };
}

const translations: Translations = {
  // Landing Page
  scanCard: { en: 'Please scan your RFID card', zh: '请扫描您的 RFID 卡' },
  secureIntelligent: { en: 'Secure · Intelligent · Real-time', zh: '安全 · 智能 · 实时' },
  poweredByResearch: { en: 'Powered by Research & Proven Systems', zh: '由研究和验证系统提供支持' },
  researchStandards: { en: 'Designed following international research standards in data security, AI workflow optimization, and smart system architecture.', zh: '遵循数据安全、AI工作流程优化和智能系统架构的国际研究标准设计。' },
  liveStats: { en: 'Live System Statistics', zh: '实时系统统计' },
  totalActiveUsers: { en: 'Total Active Users Today', zh: '今日活跃用户总数' },
  servicesProcessed: { en: 'Services Processed', zh: '已处理服务' },
  managersOnline: { en: 'Managers Online', zh: '在线管理员' },
  pcsInUse: { en: 'PCs in Use', zh: '使用中的电脑' },
  topContributors: { en: 'Top Contributors Today', zh: '今日贡献榜' },
  topUsers: { en: 'Top Users', zh: '优秀用户' },
  topManagers: { en: 'Top Managers', zh: '优秀管理员' },
  servicesCompleted: { en: 'Services Completed', zh: '完成服务数' },
  usersHandled: { en: 'Users Handled', zh: '处理用户数' },
  completionRate: { en: 'Completion Rate', zh: '完成率' },
  systemAdmin: { en: 'System Administration & Enterprise Solutions', zh: '系统管理和企业解决方案' },
  contactAdmin: { en: 'Contact Administrator', zh: '联系管理员' },
  systemOverview: { en: 'System Overview', zh: '系统概览' },
  
  // Common
  language: { en: 'Language', zh: '语言' },
  english: { en: 'English', zh: '英文' },
  chinese: { en: 'Chinese', zh: '中文' },
  login: { en: 'Login', zh: '登录' },
  logout: { en: 'Logout', zh: '登出' },
  dashboard: { en: 'Dashboard', zh: '仪表板' },
  
  // Roles
  admin: { en: 'Admin', zh: '管理员' },
  manager: { en: 'Manager', zh: '经理' },
  user: { en: 'User', zh: '用户' },
  
  // Actions
  add: { en: 'Add', zh: '添加' },
  edit: { en: 'Edit', zh: '编辑' },
  delete: { en: 'Delete', zh: '删除' },
  save: { en: 'Save', zh: '保存' },
  cancel: { en: 'Cancel', zh: '取消' },
  confirm: { en: 'Confirm', zh: '确认' },
  search: { en: 'Search', zh: '搜索' },
  filter: { en: 'Filter', zh: '筛选' },
  export: { en: 'Export Excel', zh: '导出 Excel' },
  download: { en: 'Download', zh: '下载' },
  
  // User Management
  userManagement: { en: 'User Management', zh: '用户管理' },
  addUser: { en: 'Add User', zh: '添加用户' },
  editUser: { en: 'Edit User', zh: '编辑用户' },
  fullName: { en: 'Full Name', zh: '姓名' },
  userId: { en: 'User ID', zh: '用户 ID' },
  phoneNumber: { en: 'Phone Number', zh: '电话号码' },
  jobTitle: { en: 'Job Title', zh: '职位' },
  faculty: { en: 'Faculty', zh: '院系' },
  department: { en: 'Department', zh: '部门' },
  rfidCardId: { en: 'RFID Card ID', zh: 'RFID 卡 ID' },
  status: { en: 'Status', zh: '状态' },
  active: { en: 'Active', zh: '活跃' },
  pending: { en: 'Pending', zh: '待审核' },
  blocked: { en: 'Blocked', zh: '已阻止' },
  
  // Manager Management
  managerManagement: { en: 'Manager Management', zh: '经理管理' },
  addManager: { en: 'Add Manager', zh: '添加经理' },
  
  // Service Management
  serviceManagement: { en: 'Service Management', zh: '服务管理' },
  addService: { en: 'Add Service', zh: '添加服务' },
  serviceName: { en: 'Service Name', zh: '服务名称' },
  serviceCode: { en: 'Service Code', zh: '服务代码' },
  description: { en: 'Description', zh: '描述' },
  type: { en: 'Type', zh: '类型' },
  
  // PC Management
  pcManagement: { en: 'PC Management', zh: '电脑管理' },
  addPC: { en: 'Add PC', zh: '添加电脑' },
  deviceNumber: { en: 'Device Number', zh: '设备编号' },
  location: { en: 'Location', zh: '位置' },
  available: { en: 'Available', zh: '可用' },
  inUse: { en: 'In Use', zh: '使用中' },
  maintenance: { en: 'Maintenance', zh: '维护中' },
  
  // Assignment
  assignServices: { en: 'Assign Services', zh: '分配服务' },
  selectServices: { en: 'Select Services', zh: '选择服务' },
  assignPC: { en: 'Assign PC', zh: '分配电脑' },
  
  // Check In/Out
  checkIn: { en: 'Check In', zh: '签到' },
  checkOut: { en: 'Check Out', zh: '签退' },
  checkedIn: { en: 'Checked In', zh: '已签到' },
  checkedOut: { en: 'Checked Out', zh: '已签退' },
  entryTime: { en: 'Entry Time', zh: '进入时间' },
  exitTime: { en: 'Exit Time', zh: '退出时间' },
  duration: { en: 'Duration', zh: '时长' },
  
  // Warnings
  pleaseRegister: { en: 'Please Register', zh: '请注册' },
  userNotFound: { en: 'User not found in system. Please contact administrator for registration.', zh: '系统中未找到用户。请联系管理员进行注册。' },
  
  // Statistics
  statistics: { en: 'Statistics', zh: '统计数据' },
  userStatistics: { en: 'User Statistics', zh: '用户统计' },
  managerStatistics: { en: 'Manager Statistics', zh: '经理统计' },
  dateRange: { en: 'Date Range', zh: '日期范围' },
  from: { en: 'From', zh: '从' },
  to: { en: 'To', zh: '到' },
  usersPerFaculty: { en: 'Users per Faculty', zh: '各院系用户数' },
  usersPerDepartment: { en: 'Users per Department', zh: '各部门用户数' },
  serviceUsageOverTime: { en: 'Service Usage Over Time', zh: '服务使用趋势' },
  servicesPerManager: { en: 'Services per Manager', zh: '各经理服务数' },
  managerPerformance: { en: 'Manager Performance Trend', zh: '经理业绩趋势' },
  serviceTypeDistribution: { en: 'Service Type Distribution', zh: '服务类型分布' },
  
  // Dashboard
  totalUsers: { en: 'Total Users', zh: '用户总数' },
  totalManagers: { en: 'Total Managers', zh: '经理总数' },
  activeServices: { en: 'Active Services', zh: '活跃服务' },
  activePCs: { en: 'Active PCs', zh: '活跃电脑' },
  todayAssignedUsers: { en: "Today's Assigned Users", zh: '今日分配用户' },
  pendingWarnings: { en: 'Pending Warnings', zh: '待处理警告' },
  performanceSummary: { en: 'Performance Summary', zh: '业绩总结' },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>('en');

  const t = (key: string): string => {
    return translations[key]?.[language] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
}
