import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  TrendingUp, 
  Battery, 
  Gauge,
  ChevronRight,
  Filter,
  Download,
  Share2,
  ArrowLeft,
  Plane,
  Camera,
  AlertCircle,
  CheckCircle,
  Video
} from 'lucide-react-native';
import { ThemeToggle } from '@/components/ThemeToggle';
import { LinearGradient } from 'expo-linear-gradient';

// Mock flight data
const flightLogs = [
  {
    id: 'FL-2024-001',
    date: '2024-01-15',
    time: '14:32',
    duration: '28:45',
    distance: '4.2 km',
    maxAltitude: '120 m',
    avgSpeed: '8.5 m/s',
    maxSpeed: '15.2 m/s',
    batteryUsed: '68%',
    photos: 42,
    videos: 3,
    location: 'Central Park, NY',
    status: 'completed',
    warnings: 0,
    flightMode: 'GPS Mode',
    takeoffBattery: 100,
    landingBattery: 32,
    temperature: '22°C',
    windSpeed: '3.2 m/s',
  },
  {
    id: 'FL-2024-002',
    date: '2024-01-14',
    time: '09:15',
    duration: '35:12',
    distance: '6.8 km',
    maxAltitude: '150 m',
    avgSpeed: '9.2 m/s',
    maxSpeed: '18.5 m/s',
    batteryUsed: '82%',
    photos: 68,
    videos: 5,
    location: 'Brooklyn Bridge',
    status: 'completed',
    warnings: 1,
    flightMode: 'Sport Mode',
    takeoffBattery: 100,
    landingBattery: 18,
    temperature: '18°C',
    windSpeed: '5.8 m/s',
  },
  {
    id: 'FL-2024-003',
    date: '2024-01-13',
    time: '16:48',
    duration: '18:30',
    distance: '2.1 km',
    maxAltitude: '80 m',
    avgSpeed: '6.8 m/s',
    maxSpeed: '12.0 m/s',
    batteryUsed: '45%',
    photos: 28,
    videos: 2,
    location: 'Hudson River Park',
    status: 'completed',
    warnings: 0,
    flightMode: 'GPS Mode',
    takeoffBattery: 95,
    landingBattery: 50,
    temperature: '20°C',
    windSpeed: '2.5 m/s',
  },
  {
    id: 'FL-2024-004',
    date: '2024-01-12',
    time: '11:20',
    duration: '42:18',
    distance: '8.5 km',
    maxAltitude: '180 m',
    avgSpeed: '10.5 m/s',
    maxSpeed: '20.8 m/s',
    batteryUsed: '91%',
    photos: 95,
    videos: 7,
    location: 'Manhattan Skyline',
    status: 'completed',
    warnings: 2,
    flightMode: 'Sport Mode',
    takeoffBattery: 100,
    landingBattery: 9,
    temperature: '16°C',
    windSpeed: '7.2 m/s',
  },
  {
    id: 'FL-2024-005',
    date: '2024-01-11',
    time: '08:05',
    duration: '22:50',
    distance: '3.6 km',
    maxAltitude: '95 m',
    avgSpeed: '7.8 m/s',
    maxSpeed: '14.2 m/s',
    batteryUsed: '58%',
    photos: 51,
    videos: 4,
    location: 'Times Square Area',
    status: 'completed',
    warnings: 0,
    flightMode: 'GPS Mode',
    takeoffBattery: 98,
    landingBattery: 40,
    temperature: '19°C',
    windSpeed: '4.1 m/s',
  },
];

export default function FlightHistoryScreen() {
  const router = useRouter();
  const [selectedFlight, setSelectedFlight] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'today' | 'week' | 'month'>('all');

  const selectedFlightData = flightLogs.find(f => f.id === selectedFlight);

  const totalFlights = flightLogs.length;
  const totalDistance = flightLogs.reduce((sum, f) => sum + parseFloat(f.distance), 0);
  const totalDuration = flightLogs.reduce((sum, f) => {
    const [min, sec] = f.duration.split(':').map(Number);
    return sum + min + sec / 60;
  }, 0);
  const totalPhotos = flightLogs.reduce((sum, f) => sum + f.photos, 0);

  if (selectedFlight && selectedFlightData) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
          {/* Header */}
          <View className="p-6 flex-row items-center justify-between">
            <TouchableOpacity 
              onPress={() => setSelectedFlight(null)}
              className="flex-row items-center"
            >
              <ArrowLeft className="text-foreground mr-2" size={24} />
              <Text className="text-foreground text-lg font-semibold">Flight Details</Text>
            </TouchableOpacity>
            <View className="flex-row items-center gap-3">
              <TouchableOpacity className="bg-card p-2 rounded-lg">
                <Share2 className="text-primary" size={20} />
              </TouchableOpacity>
              <TouchableOpacity className="bg-card p-2 rounded-lg">
                <Download className="text-primary" size={20} />
              </TouchableOpacity>
              <ThemeToggle />
            </View>
          </View>

          {/* Flight ID Card */}
          <View className="px-6 mb-6">
            <LinearGradient
              colors={['#06b6d4', '#0891b2', '#0e7490']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ borderRadius: 16, padding: 20 }}
            >
              <View className="flex-row items-center justify-between mb-3">
                <Text className="text-white text-2xl font-bold">{selectedFlightData.id}</Text>
                <View className="bg-white/20 px-3 py-1 rounded-full">
                  <Text className="text-white text-xs font-semibold uppercase">
                    {selectedFlightData.status}
                  </Text>
                </View>
              </View>
              <View className="flex-row items-center mb-2">
                <Calendar className="text-white/80 mr-2" size={16} />
                <Text className="text-white/90 text-sm">{selectedFlightData.date}</Text>
                <Clock className="text-white/80 ml-4 mr-2" size={16} />
                <Text className="text-white/90 text-sm">{selectedFlightData.time}</Text>
              </View>
              <View className="flex-row items-center">
                <MapPin className="text-white/80 mr-2" size={16} />
                <Text className="text-white/90 text-sm">{selectedFlightData.location}</Text>
              </View>
            </LinearGradient>
          </View>

          {/* Status Summary */}
          <View className="px-6 mb-6">
            <View className="flex-row gap-3">
              <View className="flex-1 bg-card rounded-xl p-4 border border-border">
                <View className="flex-row items-center justify-between mb-2">
                  <CheckCircle className="text-green-500" size={20} />
                  <Text className="text-green-500 text-xs font-semibold">COMPLETED</Text>
                </View>
                <Text className="text-foreground text-lg font-bold">{selectedFlightData.duration}</Text>
                <Text className="text-muted-foreground text-xs">Flight Duration</Text>
              </View>
              <View className="flex-1 bg-card rounded-xl p-4 border border-border">
                <View className="flex-row items-center justify-between mb-2">
                  <AlertCircle className="text-amber-500" size={20} />
                  <Text className="text-amber-500 text-xs font-semibold">WARNINGS</Text>
                </View>
                <Text className="text-foreground text-lg font-bold">{selectedFlightData.warnings}</Text>
                <Text className="text-muted-foreground text-xs">System Alerts</Text>
              </View>
            </View>
          </View>

          {/* Flight Statistics */}
          <View className="px-6 mb-6">
            <Text className="text-foreground text-lg font-bold mb-4">Flight Statistics</Text>
            <View className="bg-card rounded-xl border border-border overflow-hidden">
              <View className="flex-row border-b border-border">
                <View className="flex-1 p-4 border-r border-border">
                  <View className="flex-row items-center mb-2">
                    <MapPin className="text-primary mr-2" size={18} />
                    <Text className="text-muted-foreground text-xs">Distance</Text>
                  </View>
                  <Text className="text-foreground text-xl font-bold">{selectedFlightData.distance}</Text>
                </View>
                <View className="flex-1 p-4">
                  <View className="flex-row items-center mb-2">
                    <TrendingUp className="text-primary mr-2" size={18} />
                    <Text className="text-muted-foreground text-xs">Max Altitude</Text>
                  </View>
                  <Text className="text-foreground text-xl font-bold">{selectedFlightData.maxAltitude}</Text>
                </View>
              </View>
              <View className="flex-row border-b border-border">
                <View className="flex-1 p-4 border-r border-border">
                  <View className="flex-row items-center mb-2">
                    <Gauge className="text-primary mr-2" size={18} />
                    <Text className="text-muted-foreground text-xs">Avg Speed</Text>
                  </View>
                  <Text className="text-foreground text-xl font-bold">{selectedFlightData.avgSpeed}</Text>
                </View>
                <View className="flex-1 p-4">
                  <View className="flex-row items-center mb-2">
                    <Gauge className="text-primary mr-2" size={18} />
                    <Text className="text-muted-foreground text-xs">Max Speed</Text>
                  </View>
                  <Text className="text-foreground text-xl font-bold">{selectedFlightData.maxSpeed}</Text>
                </View>
              </View>
              <View className="flex-row">
                <View className="flex-1 p-4 border-r border-border">
                  <View className="flex-row items-center mb-2">
                    <Plane className="text-primary mr-2" size={18} />
                    <Text className="text-muted-foreground text-xs">Flight Mode</Text>
                  </View>
                  <Text className="text-foreground text-base font-semibold">{selectedFlightData.flightMode}</Text>
                </View>
                <View className="flex-1 p-4">
                  <View className="flex-row items-center mb-2">
                    <Battery className="text-primary mr-2" size={18} />
                    <Text className="text-muted-foreground text-xs">Battery Used</Text>
                  </View>
                  <Text className="text-foreground text-xl font-bold">{selectedFlightData.batteryUsed}</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Battery Details */}
          <View className="px-6 mb-6">
            <Text className="text-foreground text-lg font-bold mb-4">Battery Performance</Text>
            <View className="bg-card rounded-xl border border-border p-4">
              <View className="flex-row items-center justify-between mb-4">
                <View className="flex-1">
                  <Text className="text-muted-foreground text-xs mb-1">Takeoff Battery</Text>
                  <Text className="text-foreground text-2xl font-bold">{selectedFlightData.takeoffBattery}%</Text>
                </View>
                <View className="px-4">
                  <ChevronRight className="text-muted-foreground" size={24} />
                </View>
                <View className="flex-1 items-end">
                  <Text className="text-muted-foreground text-xs mb-1">Landing Battery</Text>
                  <Text className="text-foreground text-2xl font-bold">{selectedFlightData.landingBattery}%</Text>
                </View>
              </View>
              <View className="bg-muted rounded-full h-3 overflow-hidden">
                <View 
                  className="bg-primary h-full rounded-full"
                //   style={{ width: `${selectedFlightData.batteryUsed.replace('%', '')}%` }}
                />
              </View>
              <Text className="text-muted-foreground text-xs text-center mt-2">
                {selectedFlightData.batteryUsed} battery consumed during flight
              </Text>
            </View>
          </View>

          {/* Media Captured */}
          <View className="px-6 mb-6">
            <Text className="text-foreground text-lg font-bold mb-4">Media Captured</Text>
            <View className="flex-row gap-3">
              <View className="flex-1 bg-card rounded-xl p-4 border border-border">
                <Camera className="text-primary mb-3" size={24} />
                <Text className="text-foreground text-2xl font-bold mb-1">{selectedFlightData.photos}</Text>
                <Text className="text-muted-foreground text-xs">Photos Taken</Text>
              </View>
              <View className="flex-1 bg-card rounded-xl p-4 border border-border">
                <Video className="text-primary mb-3" size={24} />
                <Text className="text-foreground text-2xl font-bold mb-1">{selectedFlightData.videos}</Text>
                <Text className="text-muted-foreground text-xs">Videos Recorded</Text>
              </View>
            </View>
          </View>

          {/* Environmental Conditions */}
          <View className="px-6 mb-6">
            <Text className="text-foreground text-lg font-bold mb-4">Environmental Conditions</Text>
            <View className="bg-card rounded-xl border border-border p-4">
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-border">
                <Text className="text-muted-foreground">Temperature</Text>
                <Text className="text-foreground font-semibold">{selectedFlightData.temperature}</Text>
              </View>
              <View className="flex-row items-center justify-between">
                <Text className="text-muted-foreground">Wind Speed</Text>
                <Text className="text-foreground font-semibold">{selectedFlightData.windSpeed}</Text>
              </View>
            </View>
          </View>

          {/* Action Buttons */}
          <View className="px-6 gap-3">
            <TouchableOpacity className="bg-primary rounded-xl p-4 flex-row items-center justify-center">
              <Download className="text-primary-foreground mr-2" size={20} />
              <Text className="text-primary-foreground font-semibold text-base">Export Flight Report</Text>
            </TouchableOpacity>
            <TouchableOpacity className="bg-card border border-border rounded-xl p-4 flex-row items-center justify-center">
              <Share2 className="text-foreground mr-2" size={20} />
              <Text className="text-foreground font-semibold text-base">Share Flight Data</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        {/* Header */}
        <View className="p-6 flex-row items-center justify-between">
          <View>
            <Text className="text-foreground text-2xl font-bold">Flight History</Text>
            <Text className="text-muted-foreground text-sm mt-1">Complete flight logs and analytics</Text>
          </View>
          <View className="flex-row items-center gap-3">
            <TouchableOpacity className="bg-card p-2 rounded-lg">
              <Filter className="text-primary" size={20} />
            </TouchableOpacity>
            <ThemeToggle />
          </View>
        </View>

        {/* Statistics Overview */}
        <View className="px-6 mb-6">
          <LinearGradient
            colors={['#06b6d4', '#0891b2']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={{ borderRadius: 16, padding: 20 }}
          >
            <Text className="text-white text-lg font-bold mb-4">Overall Statistics</Text>
            <View className="flex-row flex-wrap gap-4">
              <View className="basis-[48%]">
                <Text className="text-white/70 text-xs mb-1">Total Flights</Text>
                <Text className="text-white text-2xl font-bold">{totalFlights}</Text>
              </View>
              <View className="basis-[48%]">
                <Text className="text-white/70 text-xs mb-1">Total Distance</Text>
                <Text className="text-white text-2xl font-bold">{totalDistance.toFixed(1)} km</Text>
              </View>
              <View className="basis-[48%]">
                <Text className="text-white/70 text-xs mb-1">Total Flight Time</Text>
                <Text className="text-white text-2xl font-bold">{Math.floor(totalDuration)}h {Math.round((totalDuration % 1) * 60)}m</Text>
              </View>
              <View className="basis-[48%]">
                <Text className="text-white/70 text-xs mb-1">Total Photos</Text>
                <Text className="text-white text-2xl font-bold">{totalPhotos}</Text>
              </View>
            </View>
          </LinearGradient>
        </View>

        {/* Filter Tabs */}
        <View className="px-6 mb-4">
          <View className="flex-row bg-card rounded-xl p-1 border border-border">
            {(['all', 'today', 'week', 'month'] as const).map((filterOption) => (
              <TouchableOpacity
                key={filterOption}
                onPress={() => setFilter(filterOption)}
                className={`flex-1 py-2 rounded-lg ${
                  filter === filterOption ? 'bg-primary' : ''
                }`}
              >
                <Text
                  className={`text-center text-sm font-semibold ${
                    filter === filterOption ? 'text-primary-foreground' : 'text-muted-foreground'
                  }`}
                >
                  {filterOption.charAt(0).toUpperCase() + filterOption.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Flight Logs List */}
        <View className="px-6 gap-3">
          <Text className="text-foreground text-lg font-bold mb-2">Recent Flights</Text>
          {flightLogs.map((flight) => (
            <TouchableOpacity
              key={flight.id}
              onPress={() => setSelectedFlight(flight.id)}
              className="bg-card rounded-xl border border-border overflow-hidden"
            >
              {/* Flight Header */}
              <View className="p-4 bg-primary/5 border-b border-border">
                <View className="flex-row items-center justify-between mb-2">
                  <Text className="text-foreground font-bold text-base">{flight.id}</Text>
                  <View className="flex-row items-center">
                    {flight.warnings > 0 && (
                      <View className="bg-amber-500/20 px-2 py-1 rounded mr-2">
                        <Text className="text-amber-500 text-xs font-semibold">
                          {flight.warnings} Warning{flight.warnings > 1 ? 's' : ''}
                        </Text>
                      </View>
                    )}
                    <ChevronRight className="text-muted-foreground" size={20} />
                  </View>
                </View>
                <View className="flex-row items-center">
                  <Calendar className="text-muted-foreground mr-2" size={14} />
                  <Text className="text-muted-foreground text-xs">{flight.date}</Text>
                  <Clock className="text-muted-foreground ml-3 mr-2" size={14} />
                  <Text className="text-muted-foreground text-xs">{flight.time}</Text>
                </View>
              </View>

              {/* Flight Stats */}
              <View className="p-4">
                <View className="flex-row items-center mb-3">
                  <MapPin className="text-primary mr-2" size={16} />
                  <Text className="text-foreground text-sm font-medium">{flight.location}</Text>
                </View>
                <View className="flex-row flex-wrap gap-y-2">
                  <View className="basis-1/3">
                    <Text className="text-muted-foreground text-xs mb-1">Duration</Text>
                    <Text className="text-foreground text-sm font-semibold">{flight.duration}</Text>
                  </View>
                  <View className="basis-1/3">
                    <Text className="text-muted-foreground text-xs mb-1">Distance</Text>
                    <Text className="text-foreground text-sm font-semibold">{flight.distance}</Text>
                  </View>
                  <View className="basis-1/3">
                    <Text className="text-muted-foreground text-xs mb-1">Max Alt</Text>
                    <Text className="text-foreground text-sm font-semibold">{flight.maxAltitude}</Text>
                  </View>
                  <View className="basis-1/3">
                    <Text className="text-muted-foreground text-xs mb-1">Battery</Text>
                    <Text className="text-foreground text-sm font-semibold">{flight.batteryUsed}</Text>
                  </View>
                  <View className="basis-1/3">
                    <Text className="text-muted-foreground text-xs mb-1">Photos</Text>
                    <Text className="text-foreground text-sm font-semibold">{flight.photos}</Text>
                  </View>
                  <View className="basis-1/3">
                    <Text className="text-muted-foreground text-xs mb-1">Videos</Text>
                    <Text className="text-foreground text-sm font-semibold">{flight.videos}</Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Load More */}
        <View className="px-6 mt-6">
          <TouchableOpacity className="bg-card border border-border rounded-xl p-4">
            <Text className="text-primary text-center font-semibold">Load More Flights</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}