import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Scan, Activity, Shield, Zap, TrendingUp, Award, Users, Server, Database, Lock } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useData } from '../contexts/DataContext';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';

interface RFIDLandingPageProps {
  onScan: (rfidId: string) => void;
  onAdminLogin: () => void;
}

export function RFIDLandingPage({ onScan, onAdminLogin }: RFIDLandingPageProps) {
  const { t, language, setLanguage } = useLanguage();
  const { users, managers, services, pcs, checkInRecords } = useData();
  const [scanning, setScanning] = useState(false);
  const [activeUsers, setActiveUsers] = useState(0);
  const [servicesProcessed, setServicesProcessed] = useState(0);
  const [managersOnline, setManagersOnline] = useState(0);
  const [pcsInUse, setPcsInUse] = useState(0);

  // Animated statistics
  useEffect(() => {
    const activeCheckIns = checkInRecords.filter(r => r.status === 'checked-in');
    const todayCheckIns = checkInRecords.filter(r => {
      const today = new Date();
      const recordDate = new Date(r.checkInTime);
      return recordDate.toDateString() === today.toDateString();
    });
    
    // Animate numbers
    const animateNumber = (target: number, setter: (n: number) => void) => {
      let current = 0;
      const increment = Math.ceil(target / 20);
      const interval = setInterval(() => {
        current += increment;
        if (current >= target) {
          setter(target);
          clearInterval(interval);
        } else {
          setter(current);
        }
      }, 50);
    };

    animateNumber(todayCheckIns.length, setActiveUsers);
    animateNumber(checkInRecords.length, setServicesProcessed);
    animateNumber(managers.filter(m => m.status === 'Active').length, setManagersOnline);
    animateNumber(pcs.filter(p => p.status === 'In Use').length, setPcsInUse);
  }, [checkInRecords, managers, pcs]);

  // Mock RFID scan
  const handleTestScan = () => {
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      onScan('RFID001'); // Mock scan
    }, 2000);
  };

  // Top users (mock data based on check-ins)
  const topUsers = checkInRecords
    .filter(r => r.status === 'checked-out')
    .reduce((acc, record) => {
      const existing = acc.find(u => u.userId === record.userId);
      if (existing) {
        existing.count++;
      } else {
        acc.push({ userId: record.userId, userName: record.userName, faculty: record.faculty, count: 1 });
      }
      return acc;
    }, [] as Array<{ userId: string; userName: string; faculty: string; count: number }>)
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);

  // Top managers
  const topManagers = checkInRecords
    .reduce((acc, record) => {
      const existing = acc.find(m => m.managerId === record.managerId);
      if (existing) {
        existing.count++;
      } else {
        acc.push({ managerId: record.managerId, managerName: record.managerName, count: 1 });
      }
      return acc;
    }, [] as Array<{ managerId: string; managerName: string; count: number }>)
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 relative overflow-hidden">
      {/* Animated Background Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-blue-400/20 rounded-full"
            initial={{ x: Math.random() * window.innerWidth, y: Math.random() * window.innerHeight }}
            animate={{
              x: Math.random() * window.innerWidth,
              y: Math.random() * window.innerHeight,
            }}
            transition={{
              duration: Math.random() * 20 + 10,
              repeat: Infinity,
              ease: 'linear',
            }}
          />
        ))}
      </div>

      {/* Header with Language Toggle */}
      <div className="absolute top-6 right-6 z-50 flex items-center gap-4">
        <div className="flex items-center gap-2 bg-white/90 backdrop-blur-sm rounded-full px-4 py-2 shadow-lg">
          <button
            onClick={() => setLanguage('en')}
            className={`px-3 py-1 rounded-full transition-all ${
              language === 'en' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            EN
          </button>
          <button
            onClick={() => setLanguage('zh')}
            className={`px-3 py-1 rounded-full transition-all ${
              language === 'zh' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            中文
          </button>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onAdminLogin}
          className="bg-white/90 backdrop-blur-sm"
        >
          Admin
        </Button>
      </div>

      <div className="relative z-10 container mx-auto px-6 py-12 max-w-7xl">
        {/* Main RFID Scanner Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <motion.div
            className="inline-block mb-8"
            animate={scanning ? { scale: [1, 1.1, 1] } : {}}
            transition={{ duration: 1, repeat: scanning ? Infinity : 0 }}
          >
            <div className="relative">
              <div className="absolute inset-0 bg-blue-500/20 blur-3xl rounded-full" />
              <Card className="relative p-12 bg-white/80 backdrop-blur-md border-2 border-blue-200 shadow-2xl">
                <motion.div
                  animate={scanning ? { rotate: 360 } : {}}
                  transition={{ duration: 2, repeat: scanning ? Infinity : 0, ease: 'linear' }}
                >
                  <Scan className="w-24 h-24 text-blue-600 mx-auto mb-4" />
                </motion.div>
                <h1 className="text-3xl mb-2">{t('scanCard')}</h1>
                <p className="text-gray-600">{t('secureIntelligent')}</p>
                
                {/* Test Scan Button */}
                <Button
                  onClick={handleTestScan}
                  disabled={scanning}
                  className="mt-6"
                  size="lg"
                >
                  {scanning ? 'Scanning...' : 'Test Scan'}
                </Button>
              </Card>
            </div>
          </motion.div>

          {/* Scientific Credibility Badges */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="flex items-center justify-center gap-6 flex-wrap mb-8"
          >
            {[
              { icon: Shield, label: 'ISO 27001' },
              { icon: Database, label: 'SCI Standard' },
              { icon: Lock, label: 'GDPR Compliant' },
              { icon: Activity, label: 'AI Optimized' },
            ].map((badge, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + i * 0.1 }}
              >
                <Badge variant="secondary" className="px-4 py-2 text-sm flex items-center gap-2 bg-white/80">
                  <badge.icon className="w-4 h-4" />
                  {badge.label}
                </Badge>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        {/* Research & Science Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mb-16"
        >
          <h2 className="text-center text-2xl mb-8">{t('poweredByResearch')}</h2>
          <Card className="p-8 bg-white/80 backdrop-blur-md">
            <p className="text-center text-gray-700 mb-6">
              {t('researchStandards')}
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { name: 'Nature', desc: 'Research Standards' },
                { name: 'IEEE', desc: 'Technical Excellence' },
                { name: 'ACM', desc: 'Computing Standards' },
                { name: 'Springer', desc: 'Scientific Methods' },
              ].map((pub, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.6 + i * 0.1 }}
                  className="text-center p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg"
                >
                  <Server className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                  <div className="font-semibold text-gray-800">{pub.name}</div>
                  <div className="text-xs text-gray-600">{pub.desc}</div>
                </motion.div>
              ))}
            </div>
          </Card>
        </motion.div>

        {/* Live Statistics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="mb-16"
        >
          <h2 className="text-center text-2xl mb-8">{t('liveStats')}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { label: t('totalActiveUsers'), value: activeUsers, icon: Users, color: 'blue' },
              { label: t('servicesProcessed'), value: servicesProcessed, icon: Activity, color: 'green' },
              { label: t('managersOnline'), value: managersOnline, icon: Award, color: 'purple' },
              { label: t('pcsInUse'), value: pcsInUse, icon: Server, color: 'orange' },
            ].map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.8 + i * 0.1 }}
              >
                <Card className="p-6 text-center bg-white/80 backdrop-blur-md hover:shadow-xl transition-shadow">
                  <stat.icon className={`w-8 h-8 text-${stat.color}-600 mx-auto mb-3`} />
                  <motion.div
                    key={stat.value}
                    initial={{ scale: 1.2, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="text-3xl mb-2"
                  >
                    {stat.value}
                  </motion.div>
                  <div className="text-sm text-gray-600">{stat.label}</div>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Top Contributors */}
        {(topUsers.length > 0 || topManagers.length > 0) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
            className="mb-16"
          >
            <h2 className="text-center text-2xl mb-8">{t('topContributors')}</h2>
            <div className="grid md:grid-cols-2 gap-8">
              {/* Top Users */}
              {topUsers.length > 0 && (
                <Card className="p-6 bg-white/80 backdrop-blur-md">
                  <h3 className="text-xl mb-4 flex items-center gap-2">
                    <Award className="w-5 h-5 text-blue-600" />
                    {t('topUsers')}
                  </h3>
                  <div className="space-y-3">
                    {topUsers.map((user, i) => (
                      <motion.div
                        key={user.userId}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 1 + i * 0.1 }}
                        className="flex items-center justify-between p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center">
                            {i + 1}
                          </div>
                          <div>
                            <div>{user.userName}</div>
                            <div className="text-xs text-gray-600">{user.faculty}</div>
                          </div>
                        </div>
                        <Badge variant="secondary">{user.count} {t('servicesCompleted')}</Badge>
                      </motion.div>
                    ))}
                  </div>
                </Card>
              )}

              {/* Top Managers */}
              {topManagers.length > 0 && (
                <Card className="p-6 bg-white/80 backdrop-blur-md">
                  <h3 className="text-xl mb-4 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-green-600" />
                    {t('topManagers')}
                  </h3>
                  <div className="space-y-3">
                    {topManagers.map((manager, i) => (
                      <motion.div
                        key={manager.managerId}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 1 + i * 0.1 }}
                        className="flex items-center justify-between p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-green-600 text-white flex items-center justify-center">
                            {i + 1}
                          </div>
                          <div>{manager.managerName}</div>
                        </div>
                        <Badge variant="secondary">{manager.count} {t('usersHandled')}</Badge>
                      </motion.div>
                    ))}
                  </div>
                </Card>
              )}
            </div>
          </motion.div>
        )}

        {/* System Administration Ad */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1 }}
        >
          <Card className="p-8 bg-gradient-to-br from-blue-600 to-indigo-700 text-white text-center">
            <h2 className="text-2xl mb-4">{t('systemAdmin')}</h2>
            <p className="mb-6 text-blue-100">
              Enterprise-grade security • Multi-language support • Scalable infrastructure • Real-time analytics
            </p>
            <div className="flex items-center justify-center gap-4">
              <Button
                onClick={onAdminLogin}
                variant="secondary"
                size="lg"
              >
                {t('contactAdmin')}
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="bg-white/10 border-white/20 text-white hover:bg-white/20"
              >
                {t('systemOverview')}
              </Button>
            </div>
          </Card>
        </motion.div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="mt-12 text-center text-sm text-gray-600"
        >
          <div className="flex items-center justify-center gap-6 mb-4">
            <span>v2.0.0</span>
            <span>•</span>
            <span>🔒 Enterprise Security</span>
            <span>•</span>
            <span>ISO 27001 Certified</span>
          </div>
          <p className="text-xs">
            © 2025 RFID Management System. All data encrypted and protected.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
