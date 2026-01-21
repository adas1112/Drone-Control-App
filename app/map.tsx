import { ThemeToggle } from '@/components/ThemeToggle';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import {
  AlertCircle,
  ArrowRight,
  ChevronLeft,
  Circle as CircleIcon,
  Compass,
  Flag,
  Home,
  Layers,
  Locate,
  MapPin,
  Maximize2,
  Navigation,
  Route,
  User,
  ZoomIn,
  ZoomOut
} from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import MapView, { Circle, Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';

interface LocationCoords {
  latitude: number;
  longitude: number;
}

// Calculate distance between two coordinates using Haversine formula
const calculateDistance = (coord1: LocationCoords, coord2: LocationCoords): number => {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = (coord1.latitude * Math.PI) / 180;
  const φ2 = (coord2.latitude * Math.PI) / 180;
  const Δφ = ((coord2.latitude - coord1.latitude) * Math.PI) / 180;
  const Δλ = ((coord2.longitude - coord1.longitude) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance in meters
};

// Calculate bearing between two coordinates
const calculateBearing = (coord1: LocationCoords, coord2: LocationCoords): number => {
  const φ1 = (coord1.latitude * Math.PI) / 180;
  const φ2 = (coord2.latitude * Math.PI) / 180;
  const Δλ = ((coord2.longitude - coord1.longitude) * Math.PI) / 180;

  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x =
    Math.cos(φ1) * Math.sin(φ2) -
    Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  const θ = Math.atan2(y, x);
  const bearing = ((θ * 180) / Math.PI + 360) % 360;

  return bearing;
};

// Convert bearing to cardinal direction
const bearingToDirection = (bearing: number): string => {
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round(bearing / 22.5) % 16;
  return directions[index];
};

export default function MapViewScreen() {
  const router = useRouter();
  const mapRef = useRef<MapView>(null);

  // User location (actual device location)
  const [userLocation, setUserLocation] = useState<LocationCoords | null>(null);
  const [userHeading, setUserHeading] = useState(0);

  // Drone location (simulated, offset from user)
  const [droneLocation, setDroneLocation] = useState<LocationCoords | null>(null);
  const [droneHeading, setDroneHeading] = useState(45);

  const [hasPermission, setHasPermission] = useState(false);
  const [loading, setLoading] = useState(true);
  const [mapType, setMapType] = useState<'standard' | 'satellite' | 'hybrid'>('hybrid');
  const [showGeofence, setShowGeofence] = useState(true);
  const [showFlightPath, setShowFlightPath] = useState(true);
  const [showWaypoints, setShowWaypoints] = useState(true);
  const [showConnectionLine, setShowConnectionLine] = useState(true);

  // Calculate distance and bearing between user and drone
  const distanceToDrone = userLocation && droneLocation
    ? calculateDistance(userLocation, droneLocation)
    : 0;

  const bearingToDrone = userLocation && droneLocation
    ? calculateBearing(userLocation, droneLocation)
    : 0;

  // Mock waypoints data (offset from drone location)
  const getWaypoints = (droneLoc: LocationCoords) => [
    {
      id: 2,
      name: 'Waypoint 1',
      coordinate: {
        latitude: droneLoc.latitude + 0.001,
        longitude: droneLoc.longitude + 0.001
      },
      type: 'waypoint'
    },
    {
      id: 3,
      name: 'Waypoint 2',
      coordinate: {
        latitude: droneLoc.latitude + 0.002,
        longitude: droneLoc.longitude - 0.001
      },
      type: 'waypoint'
    },
    {
      id: 4,
      name: 'Waypoint 3',
      coordinate: {
        latitude: droneLoc.latitude - 0.001,
        longitude: droneLoc.longitude + 0.002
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

        const userCoords = {
          latitude: currentLocation.coords.latitude,
          longitude: currentLocation.coords.longitude,
        };

        setUserLocation(userCoords);
        setUserHeading(currentLocation.coords.heading || 0);

        // Initialize drone location (offset from user location for demo)
        const droneCoords = {
          latitude: userCoords.latitude + 0.003,
          longitude: userCoords.longitude + 0.002,
        };
        setDroneLocation(droneCoords);
        setLoading(false);

        // Watch user location updates
        const subscription = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.High,
            timeInterval: 1000,
            distanceInterval: 1,
          },
          (newLocation) => {
            const newUserCoords = {
              latitude: newLocation.coords.latitude,
              longitude: newLocation.coords.longitude,
            };
            setUserLocation(newUserCoords);
            setUserHeading(newLocation.coords.heading || 0);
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

  // Simulate drone movement
  useEffect(() => {
    if (!droneLocation) return;

    const droneMovementInterval = setInterval(() => {
      setDroneLocation((prev) => {
        if (!prev) return prev;

        // Simulate circular movement pattern
        const angle = (Date.now() / 5000) % (2 * Math.PI);
        const radius = 0.002; // ~200m radius

        return {
          latitude: prev.latitude + Math.cos(angle) * 0.0001,
          longitude: prev.longitude + Math.sin(angle) * 0.0001,
        };
      });

      // Update drone heading to simulate rotation
      setDroneHeading((prev) => (prev + 5) % 360);
    }, 2000);

    return () => clearInterval(droneMovementInterval);
  }, [droneLocation]);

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

  const centerOnUser = () => {
    if (userLocation && mapRef.current) {
      mapRef.current.animateToRegion({
        ...userLocation,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }, 1000);
    }
  };

  const centerOnDrone = () => {
    if (droneLocation && mapRef.current) {
      mapRef.current.animateToRegion({
        ...droneLocation,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }, 1000);
    }
  };

  const fitAllMarkers = () => {
    if (userLocation && droneLocation && mapRef.current) {
      mapRef.current.fitToCoordinates([userLocation, droneLocation], {
        edgePadding: { top: 100, right: 100, bottom: 100, left: 100 },
        animated: true,
      });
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
  if (!hasPermission || !userLocation) {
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

  const waypoints = droneLocation ? getWaypoints(droneLocation) : [];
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

      {/* Map Container - Fixed Height */}
      <View style={{ height: '55%' }} className="relative">
        {/* Google Map */}
        <MapView
          ref={mapRef}
          provider={PROVIDER_GOOGLE}
          style={{ flex: 1 }}
          initialRegion={{
            ...userLocation,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }}
          mapType={mapType}
          showsUserLocation={false}
          showsMyLocationButton={false}
          showsCompass={true}
          showsScale={true}
          zoomEnabled={true}
          scrollEnabled={true}
          pitchEnabled={true}
          rotateEnabled={true}
        >
          {/* Geofence Circle around drone */}
          {showGeofence && droneLocation && (
            <Circle
              center={droneLocation}
              radius={500}
              strokeColor="rgba(239, 68, 68, 0.5)"
              fillColor="rgba(239, 68, 68, 0.1)"
              strokeWidth={2}
            />
          )}

          {/* Connection Line between User and Drone */}
          {showConnectionLine && userLocation && droneLocation && (
            <Polyline
              coordinates={[userLocation, droneLocation]}
              strokeColor="#10B981"
              strokeWidth={2}
              lineDashPattern={[5, 5]}
            />
          )}

          {/* User Position Marker */}
          {userLocation && (
            <Marker
              coordinate={userLocation}
              anchor={{ x: 0.5, y: 0.5 }}
              rotation={userHeading}
              title="Your Location"
            >
              <View className="items-center justify-center">
                <View className="bg-chart-2 p-3 rounded-full shadow-lg border-2 border-white">
                  <User color="#fff" size={20} />
                </View>
                <View className="bg-background/90 px-2 py-1 rounded mt-1">
                  <Text className="text-foreground text-xs font-semibold">YOU</Text>
                </View>
              </View>
            </Marker>
          )}

          {/* Drone Position Marker */}
          {droneLocation && (
            <Marker
              coordinate={droneLocation}
              anchor={{ x: 0.5, y: 0.5 }}
              rotation={droneHeading}
              title="Drone Position"
            >
              <View className="items-center justify-center">
                <View className="bg-primary p-3 rounded-full shadow-lg border-2 border-white">
                  <Navigation color="#fff" size={24} />
                </View>
                <View className="bg-background/90 px-2 py-1 rounded mt-1">
                  <Text className="text-foreground text-xs font-semibold">DRONE</Text>
                </View>
              </View>
            </Marker>
          )}

          {/* Waypoints */}
          {showWaypoints && waypoints.map((waypoint) => (
            <Marker
              key={waypoint.id}
              coordinate={waypoint.coordinate}
              title={waypoint.name}
            >
              <View className="items-center">
                {waypoint.type === 'home' ? (
                  <View className="bg-chart-4 p-2 rounded-full">
                    <Home color="#fff" size={16} />
                  </View>
                ) : (
                  <View className="bg-chart-3 p-2 rounded-full">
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

        {/* Right Side Controls */}
        <View className="absolute right-4 top-1/3 -mt-32 gap-5">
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

          {/* Fit All Markers */}
          <TouchableOpacity
            onPress={fitAllMarkers}
            className="bg-chart-2 rounded-xl p-3 shadow-lg"
          >
            <Maximize2 className="text-white" size={24} />
          </TouchableOpacity>

          {/* Center on User */}
          <TouchableOpacity
            onPress={centerOnUser}
            className="bg-chart-4 rounded-xl p-3 shadow-lg"
          >
            <User className="text-white" size={24} />
          </TouchableOpacity>

          {/* Center on Drone */}
          <TouchableOpacity
            onPress={centerOnDrone}
            className="bg-primary rounded-xl p-3 shadow-lg"
          >
            <Navigation className="text-primary-foreground" size={24} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Scrollable Bottom Section */}
      <ScrollView className="flex-1 bg-card border-t border-border">
        {/* Navigation Information Section */}
        <View className="px-6 py-4 border-b border-border">
          <Text className="text-foreground font-semibold mb-3">Navigation Information</Text>

          <View className="gap-3">
            {/* Distance & Bearing Card */}
            <View className="bg-background rounded-xl p-3 border border-border">
              <View className="flex-row items-center justify-between mb-2">
                <View className="flex-row items-center gap-2">
                  <ArrowRight className="text-chart-2" size={18} />
                  <Text className="text-foreground font-semibold">Distance to Drone</Text>
                </View>
                <Text className="text-primary font-bold text-lg">
                  {distanceToDrone.toFixed(0)}m
                </Text>
              </View>
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-2">
                  <Compass className="text-chart-4" size={18} />
                  <Text className="text-muted-foreground text-sm">Bearing</Text>
                </View>
                <Text className="text-foreground font-semibold">
                  {bearingToDrone.toFixed(0)}° ({bearingToDirection(bearingToDrone)})
                </Text>
              </View>
            </View>

            {/* Drone Status Card */}
            <View className="bg-background rounded-xl p-3 border border-border">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-2">
                  <View className="w-2 h-2 bg-chart-2 rounded-full" />
                  <Text className="text-foreground font-semibold">Drone Active</Text>
                </View>
                <Text className="text-muted-foreground text-sm">
                  Heading: {droneHeading.toFixed(0)}°
                </Text>
              </View>
            </View>

            {/* User GPS Coordinates Card */}
            <View className="bg-background rounded-xl p-3 border border-border">
              <View className="flex-row items-center gap-2 mb-1">
                <MapPin className="text-primary" size={16} />
                <Text className="text-muted-foreground text-xs">Your Position</Text>
              </View>
              <Text className="text-foreground font-mono text-sm">
                {userLocation.latitude.toFixed(6)}° N, {Math.abs(userLocation.longitude).toFixed(6)}° {userLocation.longitude >= 0 ? 'E' : 'W'}
              </Text>
            </View>
          </View>
        </View>

        {/* Map Layers Section */}
        <View className="px-6 py-4 border-b border-border">
          <Text className="text-foreground font-semibold mb-3">Map Layers</Text>

          <View className="flex-row flex-wrap gap-2">
            <TouchableOpacity
              onPress={() => setShowGeofence(!showGeofence)}
              className={`px-4 py-2 rounded-lg border ${showGeofence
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
              className={`px-4 py-2 rounded-lg border ${showFlightPath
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
              className={`px-4 py-2 rounded-lg border ${showWaypoints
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

            <TouchableOpacity
              onPress={() => setShowConnectionLine(!showConnectionLine)}
              className={`px-4 py-2 rounded-lg border ${showConnectionLine
                ? 'bg-primary border-primary'
                : 'bg-background border-border'
                }`}
            >
              <View className="flex-row items-center gap-2">
                <ArrowRight size={16} color={showConnectionLine ? '#fff' : undefined} className={!showConnectionLine ? 'text-muted-foreground' : ''} />
                <Text className={showConnectionLine ? 'text-primary-foreground font-semibold' : 'text-muted-foreground'}>
                  Connection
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
                  className={`flex-1 py-2 rounded-lg border ${mapType === type
                    ? 'bg-accent border-primary'
                    : 'bg-background border-border'
                    }`}
                >
                  <Text className={`text-center capitalize ${mapType === type ? 'text-accent-foreground font-semibold' : 'text-muted-foreground'
                    }`}>
                    {type}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Geofence Warning */}
        <View className="mx-6 my-4 bg-destructive/10 border border-destructive/30 rounded-xl p-3">
          <View className="flex-row items-center gap-2">
            <AlertCircle className="text-destructive" size={20} />
            <Text className="text-destructive font-semibold flex-1">
              Geofence radius: 500m from drone position
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}