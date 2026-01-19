import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker, Circle, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { ThemeToggle } from '@/components/ThemeToggle';
import { 
  MapPin,
  Navigation,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Layers,
  Target,
  Flag,
  Circle as CircleIcon,
  Route,
  Home,
  AlertCircle,
  ChevronLeft,
  Locate
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';

interface LocationCoords {
  latitude: number;
  longitude: number;
}

export default function MapViewScreen() {
  const router = useRouter();
  const mapRef = useRef<MapView>(null);
  
  const [location, setLocation] = useState<LocationCoords | null>(null);
  const [hasPermission, setHasPermission] = useState(false);
  const [loading, setLoading] = useState(true);
  const [mapType, setMapType] = useState<'standard' | 'satellite' | 'hybrid'>('hybrid');
  const [showGeofence, setShowGeofence] = useState(true);
  const [showFlightPath, setShowFlightPath] = useState(true);
  const [showWaypoints, setShowWaypoints] = useState(true);
  const [heading, setHeading] = useState(0);

  // Mock waypoints data (offset from current location)
  const getWaypoints = (currentLoc: LocationCoords) => [
    { 
      id: 1, 
      name: 'Home Point', 
      coordinate: currentLoc,
      type: 'home' 
    },
    { 
      id: 2, 
      name: 'Waypoint 1', 
      coordinate: {
        latitude: currentLoc.latitude + 0.001,
        longitude: currentLoc.longitude + 0.001
      },
      type: 'waypoint' 
    },
    { 
      id: 3, 
      name: 'Waypoint 2', 
      coordinate: {
        latitude: currentLoc.latitude + 0.002,
        longitude: currentLoc.longitude - 0.001
      },
      type: 'waypoint' 
    },
    { 
      id: 4, 
      name: 'Waypoint 3', 
      coordinate: {
        latitude: currentLoc.latitude - 0.001,
        longitude: currentLoc.longitude + 0.002
      },
      type: 'waypoint' 
    },
  ];

  // Request location permissions and get current location
  useEffect(() => {
    (async () => {
      try {
        // Request foreground location permission
        const { status } = await Location.requestForegroundPermissionsAsync();
        
        if (status !== 'granted') {
          Alert.alert(
            'Permission Denied',
            'Location permission is required to show your position on the map.',
            [{ text: 'OK' }]
          );
          setLoading(false);
          return;
        }

        setHasPermission(true);

        // Get current location
        const currentLocation = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });

        const coords = {
          latitude: currentLocation.coords.latitude,
          longitude: currentLocation.coords.longitude,
        };

        setLocation(coords);
        setHeading(currentLocation.coords.heading || 0);
        setLoading(false);

        // Watch location updates
        const subscription = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.High,
            timeInterval: 1000,
            distanceInterval: 1,
          },
          (newLocation) => {
            const newCoords = {
              latitude: newLocation.coords.latitude,
              longitude: newLocation.coords.longitude,
            };
            setLocation(newCoords);
            setHeading(newLocation.coords.heading || 0);
          }
        );

        return () => subscription.remove();
      } catch (error) {
        console.error('Error getting location:', error);
        Alert.alert('Error', 'Failed to get your location. Please try again.');
        setLoading(false);
      }
    })();
  }, []);

  const handleZoomIn = () => {
    if (mapRef.current) {
      mapRef.current.getCamera().then((camera) => {
        if (camera.zoom) {
          mapRef.current?.animateCamera({ zoom: camera.zoom + 1 });
        }
      });
    }
  };

  const handleZoomOut = () => {
    if (mapRef.current) {
      mapRef.current.getCamera().then((camera) => {
        if (camera.zoom) {
          mapRef.current?.animateCamera({ zoom: camera.zoom - 1 });
        }
      });
    }
  };

  const centerOnLocation = () => {
    if (location && mapRef.current) {
      mapRef.current.animateToRegion({
        ...location,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }, 1000);
    }
  };

  const cycleMapType = () => {
    if (mapType === 'standard') setMapType('satellite');
    else if (mapType === 'satellite') setMapType('hybrid');
    else setMapType('standard');
  };

  // Loading state
  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator size="large" color="#3B82F6" />
        <Text className="text-foreground mt-4">Getting your location...</Text>
      </SafeAreaView>
    );
  }

  // Permission denied state
  if (!hasPermission || !location) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <View className="px-6 py-4 flex-row items-center justify-between border-b border-border">
          <View className="flex-row items-center gap-3">
            <TouchableOpacity onPress={() => router.back()}>
              <ChevronLeft className="text-foreground" size={24} />
            </TouchableOpacity>
            <Text className="text-xl font-bold text-foreground">Map View</Text>
          </View>
          <ThemeToggle />
        </View>
        
        <View className="flex-1 items-center justify-center p-6">
          <Locate className="text-muted-foreground mb-4" size={64} />
          <Text className="text-foreground text-xl font-bold text-center mb-2">
            Location Access Required
          </Text>
          <Text className="text-muted-foreground text-center mb-6">
            Please enable location permissions in your device settings to use the map feature.
          </Text>
          <TouchableOpacity 
            onPress={() => Location.requestForegroundPermissionsAsync()}
            className="bg-primary px-6 py-3 rounded-lg"
          >
            <Text className="text-primary-foreground font-semibold">
              Grant Permission
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const waypoints = getWaypoints(location);
  const flightPath = waypoints.map(wp => wp.coordinate);

  return (
    <SafeAreaView className="flex-1 bg-background">
      {/* Header */}
      <View className="px-6 py-4 flex-row items-center justify-between border-b border-border">
        <View className="flex-row items-center gap-3">
          <TouchableOpacity onPress={() => router.back()}>
            <ChevronLeft className="text-foreground" size={24} />
          </TouchableOpacity>
          <View>
            <Text className="text-xl font-bold text-foreground">Map View</Text>
            <Text className="text-sm text-muted-foreground">Live Tracking</Text>
          </View>
        </View>
        <ThemeToggle />
      </View>

      {/* Map Container */}
      <View className="flex-1 relative">
        {/* Google Map */}
        <MapView
          ref={mapRef}
          provider={PROVIDER_GOOGLE}
          style={{ flex: 1 }}
          initialRegion={{
            ...location,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }}
          mapType={mapType}
          showsUserLocation={true}
          showsMyLocationButton={false}
          showsCompass={true}
          showsScale={true}
          zoomEnabled={true}
          scrollEnabled={true}
          pitchEnabled={true}
          rotateEnabled={true}
        >
          {/* Geofence Circle */}
          {showGeofence && location && (
            <Circle
              center={location}
              radius={500}
              strokeColor="rgba(239, 68, 68, 0.5)"
              fillColor="rgba(239, 68, 68, 0.1)"
              strokeWidth={2}
            />
          )}

          {/* Drone Position Marker */}
          <Marker
            coordinate={location}
            anchor={{ x: 0.5, y: 0.5 }}
            rotation={heading}
          >
            <View className="items-center justify-center">
              <View className="bg-primary p-3 rounded-full shadow-lg">
                <Navigation color="#fff" size={24} />
              </View>
            </View>
          </Marker>

          {/* Waypoints */}
          {showWaypoints && waypoints.map((waypoint) => (
            <Marker
              key={waypoint.id}
              coordinate={waypoint.coordinate}
              title={waypoint.name}
            >
              <View className="items-center">
                {waypoint.type === 'home' ? (
                  <View className="bg-chart-2 p-2 rounded-full">
                    <Home color="#fff" size={16} />
                  </View>
                ) : (
                  <View className="bg-chart-4 p-2 rounded-full">
                    <Flag color="#fff" size={16} />
                  </View>
                )}
                <View className="bg-background/90 px-2 py-1 rounded mt-1">
                  <Text className="text-foreground text-xs font-semibold">
                    {waypoint.type === 'home' ? 'HOME' : `WP${waypoint.id - 1}`}
                  </Text>
                </View>
              </View>
            </Marker>
          ))}

          {/* Flight Path */}
          {showFlightPath && (
            <Polyline
              coordinates={flightPath}
              strokeColor="#3B82F6"
              strokeWidth={3}
              lineDashPattern={[10, 5]}
            />
          )}
        </MapView>

        {/* Top Overlay - Status Cards */}
        <View className="absolute top-4 left-4 right-4 gap-3">
          {/* Drone Status Card */}
          <View className="bg-background/95 rounded-xl p-3 shadow-lg">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-2">
                <View className="w-2 h-2 bg-chart-2 rounded-full" />
                <Text className="text-foreground font-semibold">Drone Active</Text>
              </View>
              <Text className="text-muted-foreground text-sm">125.4m altitude</Text>
            </View>
          </View>

          {/* GPS Coordinates Card */}
          <View className="bg-background/95 rounded-xl p-3 shadow-lg">
            <View className="flex-row items-center gap-2 mb-1">
              <MapPin className="text-primary" size={16} />
              <Text className="text-muted-foreground text-xs">Current Position</Text>
            </View>
            <Text className="text-foreground font-mono text-sm">
              {location.latitude.toFixed(6)}° N, {Math.abs(location.longitude).toFixed(6)}° {location.longitude >= 0 ? 'E' : 'W'}
            </Text>
          </View>
        </View>

        {/* Right Side Controls */}
        <View className="absolute right-4 top-1/2 -mt-32 gap-3">
          {/* Zoom Controls */}
          <View className="bg-background/95 rounded-xl overflow-hidden shadow-lg">
            <TouchableOpacity 
              onPress={handleZoomIn}
              className="p-3 border-b border-border"
            >
              <ZoomIn className="text-foreground" size={24} />
            </TouchableOpacity>
            <TouchableOpacity 
              onPress={handleZoomOut}
              className="p-3"
            >
              <ZoomOut className="text-foreground" size={24} />
            </TouchableOpacity>
          </View>

          {/* Map Type Toggle */}
          <TouchableOpacity 
            onPress={cycleMapType}
            className="bg-background/95 rounded-xl p-3 shadow-lg"
          >
            <Layers className="text-foreground" size={24} />
          </TouchableOpacity>

          {/* Center on Location */}
          <TouchableOpacity 
            onPress={centerOnLocation}
            className="bg-primary rounded-xl p-3 shadow-lg"
          >
            <Target className="text-primary-foreground" size={24} />
          </TouchableOpacity>
        </View>

        {/* Bottom Overlay - Flight Stats */}
        <View className="absolute bottom-0 left-0 right-0">
          <LinearGradient
            colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.8)']}
            style={{ paddingTop: 40, paddingBottom: 20, paddingHorizontal: 16 }}
          >
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-white font-semibold text-lg">Flight Statistics</Text>
              <TouchableOpacity>
                <Route className="text-white" size={20} />
              </TouchableOpacity>
            </View>

            <View className="flex-row gap-3">
              <View className="flex-1 bg-white/10 rounded-xl p-3">
                <Text className="text-white/70 text-xs mb-1">Distance</Text>
                <Text className="text-white font-bold text-lg">342m</Text>
              </View>
              <View className="flex-1 bg-white/10 rounded-xl p-3">
                <Text className="text-white/70 text-xs mb-1">Duration</Text>
                <Text className="text-white font-bold text-lg">12:34</Text>
              </View>
              <View className="flex-1 bg-white/10 rounded-xl p-3">
                <Text className="text-white/70 text-xs mb-1">Speed</Text>
                <Text className="text-white font-bold text-lg">18 m/s</Text>
              </View>
            </View>
          </LinearGradient>
        </View>
      </View>

      {/* Bottom Sheet - Map Layers & Settings */}
      <View className="bg-card border-t border-border">
        <View className="px-6 py-4">
          <Text className="text-foreground font-semibold mb-3">Map Layers</Text>
          
          <View className="flex-row flex-wrap gap-2">
            <TouchableOpacity 
              onPress={() => setShowGeofence(!showGeofence)}
              className={`px-4 py-2 rounded-lg border ${
                showGeofence 
                  ? 'bg-primary border-primary' 
                  : 'bg-background border-border'
              }`}
            >
              <View className="flex-row items-center gap-2">
                <CircleIcon size={16} color={showGeofence ? '#fff' : undefined} className={!showGeofence ? 'text-muted-foreground' : ''} />
                <Text className={showGeofence ? 'text-primary-foreground font-semibold' : 'text-muted-foreground'}>
                  Geofence
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity 
              onPress={() => setShowFlightPath(!showFlightPath)}
              className={`px-4 py-2 rounded-lg border ${
                showFlightPath 
                  ? 'bg-primary border-primary' 
                  : 'bg-background border-border'
              }`}
            >
              <View className="flex-row items-center gap-2">
                <Route size={16} color={showFlightPath ? '#fff' : undefined} className={!showFlightPath ? 'text-muted-foreground' : ''} />
                <Text className={showFlightPath ? 'text-primary-foreground font-semibold' : 'text-muted-foreground'}>
                  Flight Path
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity 
              onPress={() => setShowWaypoints(!showWaypoints)}
              className={`px-4 py-2 rounded-lg border ${
                showWaypoints 
                  ? 'bg-primary border-primary' 
                  : 'bg-background border-border'
              }`}
            >
              <View className="flex-row items-center gap-2">
                <Flag size={16} color={showWaypoints ? '#fff' : undefined} className={!showWaypoints ? 'text-muted-foreground' : ''} />
                <Text className={showWaypoints ? 'text-primary-foreground font-semibold' : 'text-muted-foreground'}>
                  Waypoints
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Map Type Selector */}
          <View className="mt-4">
            <Text className="text-muted-foreground text-sm mb-2">Map Type</Text>
            <View className="flex-row gap-2">
              {(['standard', 'satellite', 'hybrid'] as const).map((type) => (
                <TouchableOpacity
                  key={type}
                  onPress={() => setMapType(type)}
                  className={`flex-1 py-2 rounded-lg border ${
                    mapType === type
                      ? 'bg-accent border-primary'
                      : 'bg-background border-border'
                  }`}
                >
                  <Text className={`text-center capitalize ${
                    mapType === type ? 'text-accent-foreground font-semibold' : 'text-muted-foreground'
                  }`}>
                    {type}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Geofence Warning */}
        <View className="mx-6 mb-4 bg-destructive/10 border border-destructive/30 rounded-xl p-3">
          <View className="flex-row items-center gap-2">
            <AlertCircle className="text-destructive" size={20} />
            <Text className="text-destructive font-semibold flex-1">
              Geofence radius: 500m from home point
            </Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}