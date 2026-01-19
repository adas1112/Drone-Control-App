import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ThemeToggle } from '@/components/ThemeToggle';
import { 
  CheckCircle2,
  XCircle,
  Clock,
  Radio,
  Satellite,
  Battery,
  Compass,
  Gauge,
  Camera,
  Wifi,
  Shield,
  AlertTriangle,
  ChevronLeft,
  Play,
  RotateCw
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

type CheckStatus = 'pending' | 'checking' | 'passed' | 'failed' | 'warning';

interface SystemCheck {
  id: string;
  title: string;
  description: string;
  status: CheckStatus;
  icon: any;
  critical: boolean;
}

export default function PreFlightChecklistScreen() {
  const router = useRouter();
  const [isRunningChecks, setIsRunningChecks] = useState(false);
  const [allChecksPassed, setAllChecksPassed] = useState(false);
  
  const [checks, setChecks] = useState<SystemCheck[]>([
    {
      id: 'drone-pairing',
      title: 'Drone Pairing',
      description: 'Establishing connection with DJI Mavic 3 Pro',
      status: 'pending',
      icon: Radio,
      critical: true
    },
    {
      id: 'gps-lock',
      title: 'GPS Signal Lock',
      description: 'Acquiring satellite signals for positioning',
      status: 'pending',
      icon: Satellite,
      critical: true
    },
    {
      id: 'battery',
      title: 'Battery Status',
      description: 'Checking battery health and charge level',
      status: 'pending',
      icon: Battery,
      critical: true
    },
    {
      id: 'compass',
      title: 'Compass Calibration',
      description: 'Verifying magnetic compass accuracy',
      status: 'pending',
      icon: Compass,
      critical: true
    },
    {
      id: 'imu',
      title: 'IMU Sensors',
      description: 'Calibrating inertial measurement unit',
      status: 'pending',
      icon: Gauge,
      critical: true
    },
    {
      id: 'camera',
      title: 'Camera System',
      description: 'Testing gimbal and camera functionality',
      status: 'pending',
      icon: Camera,
      critical: false
    },
    {
      id: 'signal',
      title: 'Signal Strength',
      description: 'Measuring controller signal quality',
      status: 'pending',
      icon: Wifi,
      critical: true
    },
    {
      id: 'geofence',
      title: 'Geofencing Check',
      description: 'Verifying flight zone restrictions',
      status: 'pending',
      icon: Shield,
      critical: true
    }
  ]);

  const runSystemChecks = async () => {
    setIsRunningChecks(true);
    setAllChecksPassed(false);

    for (let i = 0; i < checks.length; i++) {
      // Set current check to "checking"
      setChecks(prev => prev.map((check, idx) => 
        idx === i ? { ...check, status: 'checking' } : check
      ));

      // Simulate check duration
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Randomly determine pass/fail/warning (90% pass rate, 5% warning, 5% fail for non-critical)
      const rand = Math.random();
      let newStatus: CheckStatus = 'passed';
      
      if (checks[i].critical) {
        // Critical checks have higher pass rate
        if (rand < 0.95) {
          newStatus = 'passed';
        } else if (rand < 0.98) {
          newStatus = 'warning';
        } else {
          newStatus = 'failed';
        }
      } else {
        // Non-critical can fail more often
        if (rand < 0.85) {
          newStatus = 'passed';
        } else if (rand < 0.95) {
          newStatus = 'warning';
        } else {
          newStatus = 'failed';
        }
      }

      setChecks(prev => prev.map((check, idx) => 
        idx === i ? { ...check, status: newStatus } : check
      ));
    }

    setIsRunningChecks(false);

    // Check if all critical checks passed
    const criticalFailed = checks.some(c => c.critical && c.status === 'failed');
    setAllChecksPassed(!criticalFailed);
  };

  const getStatusColor = (status: CheckStatus) => {
    switch (status) {
      case 'passed': return '#10B981';
      case 'failed': return '#EF4444';
      case 'warning': return '#F59E0B';
      case 'checking': return '#3B82F6';
      default: return '#6B7280';
    }
  };

  const getStatusIcon = (status: CheckStatus) => {
    switch (status) {
      case 'passed': return CheckCircle2;
      case 'failed': return XCircle;
      case 'warning': return AlertTriangle;
      case 'checking': return Clock;
      default: return Clock;
    }
  };

  const passedCount = checks.filter(c => c.status === 'passed').length;
  const failedCount = checks.filter(c => c.status === 'failed').length;
  const warningCount = checks.filter(c => c.status === 'warning').length;
  const progressPercent = (passedCount / checks.length) * 100;

  const canTakeoff = checks.every(c => !c.critical || c.status === 'passed' || c.status === 'warning');

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        {/* Header */}
        <View className="px-6 py-4 flex-row items-center justify-between">
          <View className="flex-row items-center gap-3">
            <TouchableOpacity onPress={() => router.back()}>
              <ChevronLeft className="text-foreground" size={28} />
            </TouchableOpacity>
            <View>
              <Text className="text-2xl font-bold text-foreground">Pre-Flight Check</Text>
              <Text className="text-sm text-muted-foreground">System Verification</Text>
            </View>
          </View>
          <ThemeToggle />
        </View>

        {/* Progress Overview */}
        <View className="mx-6 mb-6">
          <LinearGradient
            colors={['#0EA5E9', '#0284C7']}
            style={{ padding: 20, borderRadius: 16 }}
          >
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-white text-lg font-bold">System Status</Text>
              <Text className="text-white text-sm">{passedCount}/{checks.length} Checks</Text>
            </View>
            
            {/* Progress Bar */}
            <View className="bg-white/20 h-2 rounded-full mb-3">
              <View 
                style={{ 
                  width: `${progressPercent}%`,
                  height: '100%',
                  backgroundColor: '#fff',
                  borderRadius: 999
                }} 
              />
            </View>

            {/* Status Summary */}
            <View className="flex-row items-center gap-4">
              <View className="flex-row items-center gap-1">
                <CheckCircle2 color="#fff" size={16} />
                <Text className="text-white text-sm">{passedCount} Passed</Text>
              </View>
              {warningCount > 0 && (
                <View className="flex-row items-center gap-1">
                  <AlertTriangle color="#FCD34D" size={16} />
                  <Text className="text-white text-sm">{warningCount} Warning</Text>
                </View>
              )}
              {failedCount > 0 && (
                <View className="flex-row items-center gap-1">
                  <XCircle color="#FCA5A5" size={16} />
                  <Text className="text-white text-sm">{failedCount} Failed</Text>
                </View>
              )}
            </View>
          </LinearGradient>
        </View>

        {/* System Checks List */}
        <View className="px-6 gap-3 mb-6">
          <Text className="text-lg font-bold text-foreground mb-2">System Checks</Text>
          
          {checks.map((check) => {
            const StatusIcon = getStatusIcon(check.status);
            const CheckIcon = check.icon;
            const statusColor = getStatusColor(check.status);

            return (
              <View 
                key={check.id}
                className="bg-card rounded-xl border border-border overflow-hidden"
              >
                <View className="p-4">
                  <View className="flex-row items-start justify-between mb-2">
                    <View className="flex-row items-center gap-3 flex-1">
                      <View 
                        style={{ backgroundColor: `${statusColor}20` }}
                        className="w-10 h-10 rounded-full items-center justify-center"
                      >
                        <CheckIcon color={statusColor} size={20} />
                      </View>
                      <View className="flex-1">
                        <View className="flex-row items-center gap-2">
                          <Text className="text-foreground font-semibold text-base">
                            {check.title}
                          </Text>
                          {check.critical && (
                            <View className="bg-destructive/20 px-2 py-0.5 rounded">
                              <Text className="text-destructive text-xs font-medium">Critical</Text>
                            </View>
                          )}
                        </View>
                        <Text className="text-muted-foreground text-sm mt-0.5">
                          {check.description}
                        </Text>
                      </View>
                    </View>

                    {/* Status Indicator */}
                    <View className="ml-2">
                      {check.status === 'checking' ? (
                        <ActivityIndicator color={statusColor} size="small" />
                      ) : (
                        <StatusIcon color={statusColor} size={24} />
                      )}
                    </View>
                  </View>

                  {/* Status Message */}
                  {check.status !== 'pending' && (
                    <View 
                      style={{ backgroundColor: `${statusColor}15` }}
                      className="mt-2 px-3 py-2 rounded-lg"
                    >
                      <Text style={{ color: statusColor }} className="text-sm font-medium">
                        {check.status === 'passed' && '✓ Check completed successfully'}
                        {check.status === 'failed' && '✗ Check failed - attention required'}
                        {check.status === 'warning' && '⚠ Check passed with warnings'}
                        {check.status === 'checking' && 'Running diagnostic...'}
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            );
          })}
        </View>

        {/* Safety Reminders */}
        <View className="mx-6 mb-6">
          <View className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4">
            <View className="flex-row items-start gap-3">
              <AlertTriangle className="text-amber-500" size={24} />
              <View className="flex-1">
                <Text className="text-amber-600 dark:text-amber-400 font-semibold mb-2">
                  Safety Reminders
                </Text>
                <Text className="text-amber-700 dark:text-amber-300 text-sm leading-5">
                  • Ensure clear airspace before takeoff{'\n'}
                  • Check weather conditions and wind speed{'\n'}
                  • Maintain visual line of sight{'\n'}
                  • Verify emergency landing zones{'\n'}
                  • Follow local aviation regulations
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <View className="px-6 gap-3">
          {!isRunningChecks && passedCount === 0 && (
            <TouchableOpacity
              onPress={runSystemChecks}
              className="bg-primary rounded-xl overflow-hidden"
            >
              <LinearGradient
                colors={['#0EA5E9', '#0284C7']}
                style={{ padding: 16 }}
              >
                <View className="flex-row items-center justify-center gap-2">
                  <Play color="#fff" size={20} fill="#fff" />
                  <Text className="text-white font-bold text-lg">Start System Check</Text>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          )}

          {!isRunningChecks && passedCount > 0 && passedCount < checks.length && (
            <TouchableOpacity
              onPress={runSystemChecks}
              className="bg-secondary rounded-xl p-4"
            >
              <View className="flex-row items-center justify-center gap-2">
                <RotateCw className="text-secondary-foreground" size={20} />
                <Text className="text-secondary-foreground font-bold text-lg">Re-run Checks</Text>
              </View>
            </TouchableOpacity>
          )}

          {!isRunningChecks && canTakeoff && passedCount === checks.length && (
            <TouchableOpacity
              onPress={() => router.push('/')}
              className="bg-primary rounded-xl overflow-hidden"
            >
              <LinearGradient
                colors={['#10B981', '#059669']}
                style={{ padding: 16 }}
              >
                <View className="flex-row items-center justify-center gap-2">
                  <CheckCircle2 color="#fff" size={24} />
                  <Text className="text-white font-bold text-lg">Ready for Takeoff</Text>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          )}

          {!isRunningChecks && failedCount > 0 && (
            <View className="bg-destructive/10 border border-destructive/30 rounded-xl p-4">
              <View className="flex-row items-start gap-3">
                <XCircle className="text-destructive" size={24} />
                <View className="flex-1">
                  <Text className="text-destructive font-semibold mb-1">
                    Critical Checks Failed
                  </Text>
                  <Text className="text-destructive/80 text-sm">
                    Please resolve all critical issues before attempting takeoff. Contact support if problems persist.
                  </Text>
                </View>
              </View>
            </View>
          )}

          <TouchableOpacity
            onPress={() => router.back()}
            className="bg-secondary rounded-xl p-4"
          >
            <Text className="text-secondary-foreground font-semibold text-center text-base">
              Cancel
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}