import { ThemeToggle } from "@/components/ThemeToggle";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as DeviceBattery from "expo-battery";
import { CameraType, CameraView, useCameraPermissions } from "expo-camera";
import { LinearGradient } from "expo-linear-gradient";
import * as MediaLibrary from "expo-media-library";
import { useRouter } from "expo-router";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ArrowUp,
  Battery,
  Bluetooth,
  Camera as CameraIcon,
  Check,
  Compass,
  Database,
  Home,
  MapPin,
  Navigation,
  Play,
  Radio,
  RefreshCw,
  Square,
  Video,
  Wifi,
  X
} from "lucide-react-native";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  GestureResponderEvent,
  Modal,
  PanResponder,
  PanResponderGestureState,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

// Mock drone list
const AVAILABLE_DRONES = [
  {
    id: "1",
    name: "DJI Mavic 3",
    model: "Mavic 3 Pro",
    signal: 95,
    battery: 87,
  },
  { id: "2", name: "DJI Mini 4", model: "Mini 4 Pro", signal: 82, battery: 92 },
  { id: "3", name: "Phantom X", model: "Phantom 5", signal: 78, battery: 65 },
];

type ConnectionStatus =
  | "disconnected"
  | "scanning"
  | "connecting"
  | "connected";

export default function DroneControlScreen() {
  const router = useRouter();
  const cameraRef = useRef<CameraView>(null);
  const [connectionStatus, setConnectionStatus] =
    useState<ConnectionStatus>("disconnected");
  const [isFlying, setIsFlying] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const [recordingTime, setRecordingTime] = useState(0);
  const [cameraType, setCameraType] = useState<CameraType>("back");
  const [showConnectionModal, setShowConnectionModal] = useState(false);
  const [availableDrones, setAvailableDrones] = useState(AVAILABLE_DRONES);
  const [selectedDrone, setSelectedDrone] = useState<
    (typeof AVAILABLE_DRONES)[0] | null
  >(null);
  const [signalStrength, setSignalStrength] = useState(98);
  const [batteryLevel, setBatteryLevel] = useState(100);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [zoom, setZoom] = useState(1);

  // Dynamic telemetry states
  const [speed, setSpeed] = useState(0);
  const [temperature, setTemperature] = useState(25);
  const [altitude, setAltitude] = useState(0);
  const [heading, setHeading] = useState(0);
  const [distance, setDistance] = useState(0);

  // Soil mapping states
  const [missionMode, setMissionMode] = useState<"manual" | "soil_mapping">("manual");
  const [soilMoisture, setSoilMoisture] = useState(45);
  const [soilPH, setSoilPH] = useState(6.5);
  const [soilNitrogen, setSoilNitrogen] = useState(50);
  const [soilPhosphorus, setSoilPhosphorus] = useState(40);
  const [soilPotassium, setSoilPotassium] = useState(120);
  const [missionActive, setMissionActive] = useState(false);
  const [coverageArea, setCoverageArea] = useState(0);
  const [coveragePercentage, setCoveragePercentage] = useState(0);
  const [waypointsCompleted, setWaypointsCompleted] = useState(0);
  const [totalWaypoints, setTotalWaypoints] = useState(45);
  const [gridSpacing, setGridSpacing] = useState(20); // meters
  const [storedSurveysCount, setStoredSurveysCount] = useState(0);

  // Joystick states
  const [leftJoystick, setLeftJoystick] = useState({ x: 0, y: 0 });
  const [rightJoystick, setRightJoystick] = useState({ x: 0, y: 0 });
  const [activeJoystickCount, setActiveJoystickCount] = useState(0);

  // MediaLibrary permission for saving to gallery
  const [mediaLibraryPermission, requestMediaLibraryPermission] =
    MediaLibrary.usePermissions();

  const isConnected = connectionStatus === "connected";

  // Joystick configuration
  const JOYSTICK_RADIUS = 48; // Half of the outer circle (w-24 = 96px)
  const DEAD_ZONE = 5; // Minimum movement threshold

  // Create PanResponder for left joystick (Altitude & Yaw)
  const leftJoystickResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onStartShouldSetPanResponderCapture: () => true,
      onMoveShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponderCapture: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        // Joystick touched - disable scrolling
        setActiveJoystickCount((prev) => prev + 1);
      },
      onPanResponderMove: (
        _evt: GestureResponderEvent,
        gestureState: PanResponderGestureState
      ) => {
        const { dx, dy } = gestureState;

        // Calculate distance from center
        const distance = Math.sqrt(dx * dx + dy * dy);

        // Limit movement to joystick radius
        if (distance > JOYSTICK_RADIUS) {
          const angle = Math.atan2(dy, dx);
          const limitedX = Math.cos(angle) * JOYSTICK_RADIUS;
          const limitedY = Math.sin(angle) * JOYSTICK_RADIUS;
          setLeftJoystick({ x: limitedX, y: limitedY });
        } else if (distance > DEAD_ZONE) {
          setLeftJoystick({ x: dx, y: dy });
        } else {
          setLeftJoystick({ x: 0, y: 0 });
        }
      },
      onPanResponderRelease: () => {
        // Return to center when released and re-enable scrolling
        setLeftJoystick({ x: 0, y: 0 });
        setActiveJoystickCount((prev) => Math.max(0, prev - 1));
      },
    })
  ).current;

  // Create PanResponder for right joystick (Pitch & Roll)
  const rightJoystickResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onStartShouldSetPanResponderCapture: () => true,
      onMoveShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponderCapture: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        // Joystick touched - disable scrolling
        setActiveJoystickCount((prev) => prev + 1);
      },
      onPanResponderMove: (
        _evt: GestureResponderEvent,
        gestureState: PanResponderGestureState
      ) => {
        const { dx, dy } = gestureState;

        // Calculate distance from center
        const distance = Math.sqrt(dx * dx + dy * dy);

        // Limit movement to joystick radius
        if (distance > JOYSTICK_RADIUS) {
          const angle = Math.atan2(dy, dx);
          const limitedX = Math.cos(angle) * JOYSTICK_RADIUS;
          const limitedY = Math.sin(angle) * JOYSTICK_RADIUS;
          setRightJoystick({ x: limitedX, y: limitedY });
        } else if (distance > DEAD_ZONE) {
          setRightJoystick({ x: dx, y: dy });
        } else {
          setRightJoystick({ x: 0, y: 0 });
        }
      },
      onPanResponderRelease: () => {
        // Return to center when released and re-enable scrolling
        setRightJoystick({ x: 0, y: 0 });
        setActiveJoystickCount((prev) => Math.max(0, prev - 1));
      },
    })
  ).current;

  // Format time as HH:MM:SS
  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Start scanning for drones
  const startScanning = () => {
    setConnectionStatus("scanning");
    setShowConnectionModal(true);

    // Simulate scanning process
    setTimeout(() => {
      setAvailableDrones(AVAILABLE_DRONES);
    }, 2000);
  };

  // Connect to selected drone
  const connectToDrone = (drone: (typeof AVAILABLE_DRONES)[0]) => {
    setSelectedDrone(drone);
    setConnectionStatus("connecting");

    // Simulate connection process
    setTimeout(() => {
      setConnectionStatus("connected");
      setSignalStrength(drone.signal);
      setBatteryLevel(drone.battery);
      setTimeout(() => {
        setShowConnectionModal(false);
        Alert.alert("Connected", `Successfully connected to ${drone.name}`);
      }, 1000);
    }, 2500);
  };

  // Disconnect from drone
  const disconnectDrone = () => {
    Alert.alert(
      "Disconnect Drone",
      "Are you sure you want to disconnect from the drone?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Disconnect",
          style: "destructive",
          onPress: () => {
            setConnectionStatus("disconnected");
            setSelectedDrone(null);
            setIsFlying(false);
            Alert.alert("Disconnected", "Drone disconnected successfully");
          },
        },
      ]
    );
  };

  // Refresh drone list
  const refreshDroneList = () => {
    setConnectionStatus("scanning");
    setAvailableDrones([]);

    setTimeout(() => {
      setAvailableDrones(AVAILABLE_DRONES);
      setConnectionStatus("disconnected");
    }, 2000);
  };

  // Start recording timer
  useEffect(() => {
    if (isRecording) {
      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      setRecordingTime(0);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isRecording]);

  // Get device battery level
  useEffect(() => {
    const getBatteryLevel = async () => {
      const level = await DeviceBattery.getBatteryLevelAsync();
      setBatteryLevel(Math.round(level * 100));
    };

    // Get initial battery level
    getBatteryLevel();

    // Subscribe to battery level changes
    const subscription = DeviceBattery.addBatteryLevelListener(({ batteryLevel }) => {
      setBatteryLevel(Math.round(batteryLevel * 100));
    });

    return () => {
      subscription.remove();
    };
  }, []);

  // Simulate real-time telemetry updates continuously
  useEffect(() => {
    const telemetryInterval = setInterval(() => {
      // Update speed with smooth variations (0-25 m/s)
      setSpeed((prev) => {
        const change = (Math.random() - 0.5) * 2;
        const newSpeed = Math.max(0, Math.min(25, prev + change));
        return Math.round(newSpeed * 10) / 10;
      });

      // Update temperature with gradual changes (20-45°C)
      setTemperature((prev) => {
        const change = (Math.random() - 0.5) * 0.5;
        const newTemp = Math.max(20, Math.min(45, prev + change));
        return Math.round(newTemp * 10) / 10;
      });

      // Update altitude with variations (0-200m)
      setAltitude((prev) => {
        const change = (Math.random() - 0.5) * 3;
        const newAltitude = Math.max(0, Math.min(200, prev + change));
        return Math.round(newAltitude * 10) / 10;
      });

      // Update heading with smooth rotation (0-359°)
      setHeading((prev) => {
        const change = Math.floor((Math.random() - 0.5) * 10);
        let newHeading = prev + change;
        if (newHeading < 0) newHeading += 360;
        if (newHeading >= 360) newHeading -= 360;
        return newHeading;
      });

      // Update distance from home (0-500m)
      setDistance((prev) => {
        const change = Math.floor((Math.random() - 0.5) * 10);
        const newDistance = Math.max(0, Math.min(500, prev + change));
        return newDistance;
      });
    }, 1500); // Update every 1.5 seconds

    return () => {
      clearInterval(telemetryInterval);
    };
  }, [connectionStatus]);

  // Simulate soil data updates during active missions
  useEffect(() => {
    let soilDataInterval: ReturnType<typeof setInterval> | null = null;

    if (missionActive && missionMode === "soil_mapping") {
      soilDataInterval = setInterval(() => {
        // Update soil moisture (0-100%)
        // Realistic range: 0-30% dry, 30-60% optimal, 60-100% wet
        setSoilMoisture((prev) => {
          const change = (Math.random() - 0.5) * 5;
          const newMoisture = Math.max(0, Math.min(100, prev + change));
          return Math.round(newMoisture * 10) / 10;
        });

        // Update soil pH (4.0-9.0)
        // Realistic range: 4-6 acidic, 6-7.5 neutral/optimal, 7.5-9 alkaline
        setSoilPH((prev) => {
          const change = (Math.random() - 0.5) * 0.2;
          const newPH = Math.max(4, Math.min(9, prev + change));
          return Math.round(newPH * 10) / 10;
        });

        // Update Nitrogen (0-100 ppm)
        setSoilNitrogen((prev) => {
          const change = (Math.random() - 0.5) * 5;
          const newN = Math.max(0, Math.min(100, prev + change));
          return Math.round(newN);
        });

        // Update Phosphorus (0-80 ppm)
        setSoilPhosphorus((prev) => {
          const change = (Math.random() - 0.5) * 4;
          const newP = Math.max(0, Math.min(80, prev + change));
          return Math.round(newP);
        });

        // Update Potassium (0-200 ppm)
        setSoilPotassium((prev) => {
          const change = (Math.random() - 0.5) * 8;
          const newK = Math.max(0, Math.min(200, prev + change));
          return Math.round(newK);
        });

        // Update mission progress
        setWaypointsCompleted((prev) => {
          if (prev < totalWaypoints) {
            return prev + 1;
          }
          return prev;
        });

        setCoveragePercentage((prev) => {
          const newPercentage = (waypointsCompleted / totalWaypoints) * 100;
          return Math.min(100, Math.round(newPercentage));
        });

        // Update coverage area (hectares)
        // Assuming each waypoint covers gridSpacing x gridSpacing area
        setCoverageArea((prev) => {
          const areaPerWaypoint = (gridSpacing * gridSpacing) / 10000; // Convert m² to hectares
          return Math.round((waypointsCompleted * areaPerWaypoint) * 100) / 100;
        });
      }, 2000); // Update every 2 seconds
    }

    return () => {
      if (soilDataInterval) {
        clearInterval(soilDataInterval);
      }
    };
  }, [missionActive, missionMode, waypointsCompleted, totalWaypoints, gridSpacing]);

  // Storage key for survey data
  const STORAGE_KEY = '@survey_data';

  // Function to save survey data
  const saveSurveyData = async () => {
    try {
      const surveyRecord = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        soilMoisture,
        soilPH,
        soilNitrogen,
        soilPhosphorus,
        soilPotassium,
        waypointsCompleted,
        totalWaypoints,
        coverageArea,
        gridSpacing,
      };

      // Get existing surveys
      const existingData = await AsyncStorage.getItem(STORAGE_KEY);
      const surveys = existingData ? JSON.parse(existingData) : [];

      // Add new survey
      surveys.push(surveyRecord);

      // Save back to storage
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(surveys));

      console.log('Survey data saved successfully:', surveyRecord);
    } catch (error) {
      console.error('Error saving survey data:', error);
      Alert.alert('Storage Error', 'Failed to save survey data');
    }
  };

  // Auto-stop survey when it reaches 100% completion
  useEffect(() => {
    if (missionActive && coveragePercentage >= 100) {
      setMissionActive(false);

      // Save survey data
      saveSurveyData();

      Alert.alert(
        "Survey Completed! 🎉",
        `Soil mapping survey completed successfully!\n\n` +
        `Waypoints: ${waypointsCompleted}/${totalWaypoints}\n` +
        `Area covered: ${coverageArea} hectares\n\n` +
        `All soil data has been saved.`
      );
    }
  }, [missionActive, coveragePercentage, waypointsCompleted, totalWaypoints, coverageArea]);

  // Mission control functions
  const startMission = () => {
    // Show informational message if disconnected, but allow survey to proceed
    if (!isConnected) {
      Alert.alert(
        "Simulation Mode",
        `Starting soil mapping survey in simulation mode with ${gridSpacing}m grid spacing.\n\nConnect a drone for live data collection.`
      );
    } else {
      Alert.alert("Mission Started", `Starting soil mapping survey with ${gridSpacing}m grid spacing.`);
    }

    setMissionActive(true);
    setWaypointsCompleted(0);
    setCoveragePercentage(0);
    setCoverageArea(0);
  };

  const stopMission = () => {
    setMissionActive(false);
    Alert.alert(
      "Mission Stopped",
      `Mission paused at ${coveragePercentage}% completion.\n` +
      `Waypoints: ${waypointsCompleted}/${totalWaypoints}\n` +
      `Area covered: ${coverageArea} hectares`
    );
  };

  const resetMission = () => {
    setMissionActive(false);
    setWaypointsCompleted(0);
    setCoveragePercentage(0);
    setCoverageArea(0);
  };

  // Get color for soil moisture
  const getMoistureColor = (moisture: number) => {
    if (moisture < 30) return "#EF4444"; // Red - Dry
    if (moisture < 60) return "#10B981"; // Green - Optimal
    return "#3B82F6"; // Blue - Wet
  };

  // Get color for soil pH
  const getPHColor = (ph: number) => {
    if (ph < 6) return "#F97316"; // Orange - Acidic
    if (ph < 7.5) return "#10B981"; // Green - Neutral/Optimal
    return "#3B82F6"; // Blue - Alkaline
  };

  // Handle photo capture
  const handleTakePhoto = async () => {
    if (!permission?.granted) {
      Alert.alert(
        "Permission Required",
        "Camera permission is required to take photos."
      );
      return;
    }

    // Check media library permission
    if (!mediaLibraryPermission?.granted) {
      const { granted } = await requestMediaLibraryPermission();
      if (!granted) {
        Alert.alert(
          "Permission Required",
          "Media library permission is required to save photos to your gallery."
        );
        return;
      }
    }

    if (cameraRef.current) {
      try {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 1,
          base64: false,
        });

        if (photo?.uri) {
          // Save to device gallery
          try {
            const asset = await MediaLibrary.createAssetAsync(photo.uri);
            await MediaLibrary.createAlbumAsync("SkyCommand", asset, false);
            Alert.alert(
              "Photo Saved!",
              "Your photo has been saved to the gallery in the SkyCommand album."
            );
            console.log("Photo saved to gallery:", asset.uri);
          } catch (saveError) {
            console.error("Error saving to gallery:", saveError);
            Alert.alert(
              "Saved Locally",
              "Photo captured but couldn't save to gallery. Check permissions."
            );
          }
        }
      } catch (error) {
        console.error("Error taking photo:", error);
        Alert.alert("Error", "Failed to capture photo");
      }
    }
  };

  // Handle zoom toggle
  const handleZoom = () => {
    setZoom((prevZoom) => (prevZoom === 1 ? 2 : 1));
  };

  // Handle recording toggle
  const handleRecordToggle = async () => {
    if (!permission?.granted) {
      Alert.alert(
        "Permission Required",
        "Camera permission is required to record video."
      );
      return;
    }

    if (isRecording) {
      // Stop recording
      if (cameraRef.current) {
        try {
          cameraRef.current.stopRecording();
          setIsRecording(false);
        } catch (error) {
          console.error("Error stopping recording:", error);
          Alert.alert("Error", "Failed to stop recording");
        }
      }
    } else {
      // Check media library permission before starting
      if (!mediaLibraryPermission?.granted) {
        const { granted } = await requestMediaLibraryPermission();
        if (!granted) {
          Alert.alert(
            "Permission Required",
            "Media library permission is required to save videos to your gallery."
          );
          return;
        }
      }

      // Start recording
      if (cameraRef.current) {
        try {
          setIsRecording(true);
          const video = await cameraRef.current.recordAsync();

          if (video?.uri) {
            // Save to device gallery
            try {
              const asset = await MediaLibrary.createAssetAsync(video.uri);
              await MediaLibrary.createAlbumAsync("SkyCommand", asset, false);
              Alert.alert(
                "Video Saved!",
                "Your video has been saved to the gallery in the SkyCommand album."
              );
              console.log("Video saved to gallery:", asset.uri);
            } catch (saveError) {
              console.error("Error saving to gallery:", saveError);
              Alert.alert(
                "Saved Locally",
                "Video recorded but couldn't save to gallery. Check permissions."
              );
            }
          }
        } catch (error) {
          console.error("Error recording:", error);
          setIsRecording(false);
          Alert.alert("Error", "Failed to record video");
        }
      }
    }
  };

  // Handle camera permission
  if (!permission) {
    return (
      <SafeAreaView className="flex-1 bg-background items-center justify-center">
        <Text className="text-foreground">Loading camera...</Text>
      </SafeAreaView>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView className="flex-1 bg-background items-center justify-center px-6">
        <CameraIcon className="text-muted-foreground mb-4" size={64} />
        <Text className="text-foreground text-xl font-bold mb-2 text-center">
          Camera Permission Required
        </Text>
        <Text className="text-muted-foreground text-center mb-6">
          We need access to your camera to show live drone feed
        </Text>
        <TouchableOpacity
          onPress={requestPermission}
          className="bg-primary px-6 py-3 rounded-xl"
        >
          <Text className="text-primary-foreground font-semibold">
            Grant Permission
          </Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView
        contentContainerStyle={{ paddingBottom: 120 }}
        scrollEnabled={activeJoystickCount === 0}
      >
        {/* Header */}
        <View className="px-6 py-4 flex-row items-center justify-between">
          <View>
            <Text className="text-2xl font-bold text-foreground">
              SkyCommand
            </Text>
            <Text className="text-sm text-muted-foreground">
              Drone Control Center
            </Text>
          </View>
          <ThemeToggle />
        </View>

        {/* Connection Status Bar */}
        <View className="mx-6 mb-6">
          <TouchableOpacity
            onPress={() => {
              if (isConnected) {
                disconnectDrone();
              } else {
                startScanning();
              }
            }}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={
                isConnected ? ["#10B981", "#059669"] : ["#EF4444", "#DC2626"]
              }
              style={{ padding: 16, borderRadius: 12 }}
            >
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-2">
                  <Radio color="#fff" size={20} />
                  <View>
                    <Text className="text-white font-semibold">
                      {isConnected ? "Connected" : "Disconnected"}
                    </Text>
                    {isConnected && selectedDrone && (
                      <Text className="text-white/80 text-xs mt-0.5">
                        {selectedDrone.name}
                      </Text>
                    )}
                  </View>
                </View>
                <View className="flex-row items-center gap-4">
                  <View className="flex-row items-center gap-1">
                    <Wifi color="#fff" size={16} />
                    <Text className="text-white text-sm">
                      {signalStrength}%
                    </Text>
                  </View>
                  <View className="flex-row items-center gap-1">
                    <Battery color="#fff" size={16} />
                    <Text className="text-white text-sm">{batteryLevel}%</Text>
                  </View>
                </View>
              </View>
              {!isConnected && (
                <Text className="text-white/70 text-xs mt-2">
                  Tap to connect to a drone
                </Text>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Connection Modal */}
        <Modal
          visible={showConnectionModal}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowConnectionModal(false)}
        >
          <View className="flex-1 bg-black/50 justify-end">
            <View
              className="bg-background rounded-t-3xl"
              style={{ maxHeight: "80%" }}
            >
              {/* Modal Header */}
              <View className="p-6 border-b border-border">
                <View className="flex-row items-center justify-between">
                  <View>
                    <Text className="text-xl font-bold text-foreground">
                      Connect to Drone
                    </Text>
                    <Text className="text-sm text-muted-foreground mt-1">
                      {connectionStatus === "scanning" &&
                        "Scanning for available drones..."}
                      {connectionStatus === "connecting" &&
                        "Establishing connection..."}
                      {connectionStatus === "connected" &&
                        "Connection successful!"}
                      {connectionStatus === "disconnected" &&
                        "Select a drone to connect"}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => setShowConnectionModal(false)}
                    className="bg-muted p-2 rounded-full"
                  >
                    <X className="text-foreground" size={20} />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Scanning State */}
              {connectionStatus === "scanning" &&
                availableDrones.length === 0 && (
                  <View className="p-12 items-center justify-center">
                    <ActivityIndicator size="large" color="#3B82F6" />
                    <Text className="text-muted-foreground mt-4">
                      Scanning for drones...
                    </Text>
                  </View>
                )}

              {/* Connecting State */}
              {connectionStatus === "connecting" && (
                <View className="p-12 items-center justify-center">
                  <View className="bg-primary/20 p-6 rounded-full mb-4">
                    <Bluetooth className="text-primary" size={48} />
                  </View>
                  <Text className="text-foreground font-semibold text-lg">
                    Connecting to {selectedDrone?.name}
                  </Text>
                  <Text className="text-muted-foreground mt-2">
                    Please wait...
                  </Text>
                  <ActivityIndicator
                    size="large"
                    color="#3B82F6"
                    className="mt-6"
                  />
                </View>
              )}

              {/* Connected State */}
              {connectionStatus === "connected" && (
                <View className="p-12 items-center justify-center">
                  <View className="bg-chart-2/20 p-6 rounded-full mb-4">
                    <Check className="text-chart-2" size={48} />
                  </View>
                  <Text className="text-foreground font-semibold text-lg">
                    Connected Successfully!
                  </Text>
                  <Text className="text-muted-foreground mt-2">
                    {selectedDrone?.name}
                  </Text>
                </View>
              )}

              {/* Available Drones List */}
              {(connectionStatus === "scanning" ||
                connectionStatus === "disconnected") &&
                availableDrones.length > 0 && (
                  <ScrollView className="flex-1">
                    <View className="p-6">
                      <View className="flex-row items-center justify-between mb-4">
                        <Text className="text-sm font-semibold text-muted-foreground">
                          AVAILABLE DRONES ({availableDrones.length})
                        </Text>
                        <TouchableOpacity
                          onPress={refreshDroneList}
                          className="flex-row items-center gap-2 bg-muted px-3 py-2 rounded-lg"
                        >
                          <RefreshCw className="text-foreground" size={14} />
                          <Text className="text-foreground text-xs font-semibold">
                            Refresh
                          </Text>
                        </TouchableOpacity>
                      </View>

                      {availableDrones.map((drone) => (
                        <TouchableOpacity
                          key={drone.id}
                          onPress={() => connectToDrone(drone)}
                          className="bg-card border border-border rounded-xl p-4 mb-3"
                          activeOpacity={0.7}
                        >
                          <View className="flex-row items-center justify-between">
                            <View className="flex-row items-center gap-3 flex-1">
                              <View className="bg-primary/20 p-3 rounded-full">
                                <Radio className="text-primary" size={24} />
                              </View>
                              <View className="flex-1">
                                <Text className="text-foreground font-semibold text-base">
                                  {drone.name}
                                </Text>
                                <Text className="text-muted-foreground text-sm mt-0.5">
                                  {drone.model}
                                </Text>
                                <View className="flex-row items-center gap-4 mt-2">
                                  <View className="flex-row items-center gap-1">
                                    <Wifi className="text-chart-2" size={14} />
                                    <Text className="text-muted-foreground text-xs">
                                      {drone.signal}%
                                    </Text>
                                  </View>
                                  <View className="flex-row items-center gap-1">
                                    <Battery
                                      className="text-chart-2"
                                      size={14}
                                    />
                                    <Text className="text-muted-foreground text-xs">
                                      {drone.battery}%
                                    </Text>
                                  </View>
                                </View>
                              </View>
                            </View>
                            <View className="bg-primary px-4 py-2 rounded-lg">
                              <Text className="text-primary-foreground font-semibold text-sm">
                                Connect
                              </Text>
                            </View>
                          </View>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </ScrollView>
                )}

              {/* No Drones Found */}
              {connectionStatus === "disconnected" &&
                availableDrones.length === 0 && (
                  <View className="p-12 items-center justify-center">
                    <View className="bg-muted p-6 rounded-full mb-4">
                      <Radio className="text-muted-foreground" size={48} />
                    </View>
                    <Text className="text-foreground font-semibold text-lg">
                      No Drones Found
                    </Text>
                    <Text className="text-muted-foreground mt-2 text-center">
                      Make sure your drone is powered on and in range
                    </Text>
                    <TouchableOpacity
                      onPress={startScanning}
                      className="bg-primary px-6 py-3 rounded-xl mt-6"
                    >
                      <Text className="text-primary-foreground font-semibold">
                        Start Scanning
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
            </View>
          </View>
        </Modal>

        {/* Live Camera Feed */}
        <View className="mx-6 mb-6">
          <View className="bg-card rounded-2xl overflow-hidden border border-border">
            <View className="aspect-video">
              <CameraView
                ref={cameraRef}
                style={{ flex: 1 }}
                facing={cameraType}
                mode="video"
                zoom={zoom}
              />
            </View>

            {/* Camera Overlay Controls */}
            <View className="absolute top-4 left-4 right-4 flex-row justify-between">
              <View
                style={{
                  backgroundColor: isRecording
                    ? "rgba(239, 68, 68, 0.9)"
                    : "rgba(0, 0, 0, 0.6)",
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  borderRadius: 8,
                }}
              >
                <Text className="text-white text-xs font-semibold">
                  {isRecording ? "● REC" : "READY"}
                </Text>
              </View>
              <View className="flex-row gap-2">
                <View
                  style={{
                    backgroundColor: "rgba(0, 0, 0, 0.6)",
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    borderRadius: 8,
                  }}
                >
                  <Text className="text-white text-xs font-semibold">
                    {zoom}x
                  </Text>
                </View>
                <View
                  style={{
                    backgroundColor: "rgba(0, 0, 0, 0.6)",
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    borderRadius: 8,
                  }}
                >
                  <Text className="text-white text-xs font-semibold">
                    {formatTime(recordingTime)}
                  </Text>
                </View>
              </View>
            </View>

            {/* Camera Action Buttons */}
            <View className="absolute bottom-4 left-4 right-4 flex-row justify-center gap-3">
              <TouchableOpacity
                onPress={handleRecordToggle}
                className="bg-destructive p-3 rounded-full"
              >
                {isRecording ? (
                  <Square color="#fff" size={20} fill="#fff" />
                ) : (
                  <Video color="#fff" size={20} />
                )}
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleTakePhoto}
                className="bg-primary p-3 rounded-full"
              >
                <CameraIcon color="#fff" size={20} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Virtual Joystick Controls */}
        <View className="px-6 mb-6">
          <Text className="text-lg font-bold text-foreground mb-3">
            Virtual Controls
          </Text>
          <View className="flex-row justify-between gap-4">
            {/* Left Joystick - Altitude & Yaw */}
            <View className="flex-1 bg-card border border-border rounded-2xl aspect-square items-center justify-center">
              <View
                className="w-24 h-24 rounded-full border-2 border-primary items-center justify-center"
                {...leftJoystickResponder.panHandlers}
              >
                <View
                  className="w-12 h-12 rounded-full bg-primary shadow-lg"
                  style={{
                    transform: [
                      { translateX: leftJoystick.x },
                      { translateY: leftJoystick.y },
                    ],
                  }}
                />
              </View>
              <Text className="text-muted-foreground text-xs mt-3">
                Altitude / Yaw
              </Text>
              <View className="flex-row gap-3 mt-1">
                <Text className="text-foreground text-xs font-mono">
                  Y: {Math.round((leftJoystick.y / JOYSTICK_RADIUS) * 100)}%
                </Text>
                <Text className="text-foreground text-xs font-mono">
                  X: {Math.round((leftJoystick.x / JOYSTICK_RADIUS) * 100)}%
                </Text>
              </View>
            </View>

            {/* Right Joystick - Pitch & Roll */}
            <View className="flex-1 bg-card border border-border rounded-2xl aspect-square items-center justify-center">
              <View
                className="w-24 h-24 rounded-full border-2 border-chart-2 items-center justify-center"
                {...rightJoystickResponder.panHandlers}
              >
                <View
                  className="w-12 h-12 rounded-full bg-chart-2 shadow-lg"
                  style={{
                    transform: [
                      { translateX: rightJoystick.x },
                      { translateY: rightJoystick.y },
                    ],
                  }}
                />
              </View>
              <Text className="text-muted-foreground text-xs mt-3">
                Pitch / Roll
              </Text>
              <View className="flex-row gap-3 mt-1">
                <Text className="text-foreground text-xs font-mono">
                  Y: {Math.round((rightJoystick.y / JOYSTICK_RADIUS) * 100)}%
                </Text>
                <Text className="text-foreground text-xs font-mono">
                  X: {Math.round((rightJoystick.x / JOYSTICK_RADIUS) * 100)}%
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Telemetry Dashboard */}
        <View className="px-6 mb-6">
          <Text className="text-lg font-bold text-foreground mb-3">
            Live Telemetry
          </Text>
          <View className="flex-row flex-wrap gap-3">
            <View className="bg-card border border-border rounded-xl p-4 basis-[48%]">
              <View className="flex-row items-center gap-2 mb-2">
                <Battery className="text-primary" size={18} />
                <Text className="text-muted-foreground text-sm">Battery</Text>
              </View>
              <Text className="text-foreground text-2xl font-bold">{batteryLevel.toFixed(1)}%</Text>
            </View>

            <View className="bg-card border border-border rounded-xl p-4 basis-[48%]">
              <View className="flex-row items-center gap-2 mb-2">
                <Activity className="text-chart-2" size={18} />
                <Text className="text-muted-foreground text-sm">Speed</Text>
              </View>
              <Text className="text-foreground text-2xl font-bold">
                {speed.toFixed(1)} m/s
              </Text>
            </View>

            <View className="bg-card border border-border rounded-xl p-4 basis-[48%]">
              <View className="flex-row items-center gap-2 mb-2">
                <ArrowUp className="text-chart-3" size={18} />
                <Text className="text-muted-foreground text-sm">Altitude</Text>
              </View>
              <Text className="text-foreground text-2xl font-bold">{altitude.toFixed(1)}m</Text>
            </View>

            <View className="bg-card border border-border rounded-xl p-4 basis-[48%]">
              <View className="flex-row items-center gap-2 mb-2">
                <AlertTriangle className="text-destructive" size={18} />
                <Text className="text-muted-foreground text-sm">Temperature</Text>
              </View>
              <Text className="text-foreground text-2xl font-bold">{temperature.toFixed(1)}°C</Text>
            </View>

            <View className="bg-card border border-border rounded-xl p-4 basis-[48%]">
              <View className="flex-row items-center gap-2 mb-2">
                <Compass className="text-chart-4" size={18} />
                <Text className="text-muted-foreground text-sm">Heading</Text>
              </View>
              <Text className="text-foreground text-2xl font-bold">{heading}°</Text>
            </View>

            <View className="bg-card border border-border rounded-xl p-4 basis-[48%]">
              <View className="flex-row items-center gap-2 mb-2">
                <MapPin className="text-chart-1" size={18} />
                <Text className="text-muted-foreground text-sm">Distance</Text>
              </View>
              <Text className="text-foreground text-2xl font-bold">{distance}m</Text>
            </View>
          </View>
        </View>

        {/* GPS Coordinates */}
        <View className="mx-6 mb-6">
          <View className="bg-card border border-border rounded-xl p-4">
            <Text className="text-muted-foreground text-sm mb-2">
              GPS Coordinates
            </Text>
            <Text className="text-foreground font-mono">
              37.7749° N, 122.4194° W
            </Text>
            <Text className="text-muted-foreground text-xs mt-1">
              Satellites: 18 • Accuracy: ±2m
            </Text>
          </View>
        </View>

        {/* Flight Control Panel */}
        <View className="px-6 mb-6">
          <Text className="text-lg font-bold text-foreground mb-3">
            Flight Controls
          </Text>
          <View className="flex-row flex-wrap gap-3">
            <TouchableOpacity
              onPress={() => setIsFlying(!isFlying)}
              className="bg-chart-2 rounded-xl p-4 basis-[48%] items-center"
            >
              <Play color="#fff" size={24} />
              <Text className="text-white font-semibold mt-2">
                {isFlying ? "Land" : "Takeoff"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity className="bg-primary rounded-xl p-4 basis-[48%] items-center">
              <Navigation color="#fff" size={24} />
              <Text className="text-primary-foreground font-semibold mt-2">
                Hover
              </Text>
            </TouchableOpacity>

            <TouchableOpacity className="bg-chart-4 rounded-xl p-4 basis-[48%] items-center">
              <Home color="#fff" size={24} />
              <Text className="text-white font-semibold mt-2">Return Home</Text>
            </TouchableOpacity>

            <TouchableOpacity className="bg-destructive rounded-xl p-4 basis-[48%] items-center">
              <AlertTriangle color="#fff" size={24} />
              <Text className="text-white font-semibold mt-2">Emergency</Text>
            </TouchableOpacity>
          </View>
        </View>


        {/* Flight Mode */}
        <View className="mx-6 mb-6">
          <View className="bg-accent rounded-xl p-4 flex-row items-center justify-between">
            <View>
              <Text className="text-muted-foreground text-sm">Flight Mode</Text>
              <Text className="text-foreground font-bold text-lg">
                GPS Mode
              </Text>
            </View>
            <View className="bg-chart-2 px-4 py-2 rounded-lg">
              <Text className="text-white font-semibold">STABLE</Text>
            </View>
          </View>
        </View>

        {/* Mission Mode Selector */}
        <View className="px-6 mb-6">
          <Text className="text-lg font-bold text-foreground mb-3">
            Mission Mode
          </Text>
          <View className="flex-row gap-3">
            <TouchableOpacity
              onPress={() => {
                setMissionMode("manual");
                if (missionActive) {
                  stopMission();
                }
              }}
              className={`flex-1 rounded-xl p-4 border-2 ${missionMode === "manual"
                ? "bg-primary/10 border-primary"
                : "bg-card border-border"
                }`}
            >
              <Navigation
                className={missionMode === "manual" ? "text-primary" : "text-muted-foreground"}
                size={24}
              />
              <Text
                className={`font-semibold mt-2 ${missionMode === "manual" ? "text-primary" : "text-foreground"
                  }`}
              >
                Manual Control
              </Text>
              <Text className="text-muted-foreground text-xs mt-1">
                Direct flight control
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setMissionMode("soil_mapping")}
              className={`flex-1 rounded-xl p-4 border-2 ${missionMode === "soil_mapping"
                ? "bg-chart-2/10 border-chart-2"
                : "bg-card border-border"
                }`}
            >
              <Compass
                className={missionMode === "soil_mapping" ? "text-chart-2" : "text-muted-foreground"}
                size={24}
              />
              <Text
                className={`font-semibold mt-2 ${missionMode === "soil_mapping" ? "text-chart-2" : "text-foreground"
                  }`}
              >
                Soil Mapping
              </Text>
              <Text className="text-muted-foreground text-xs mt-1">
                Agricultural survey
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Soil Mapping Dashboard - Only visible when soil_mapping mode is selected */}
        {missionMode === "soil_mapping" && (
          <>
            {/* Soil Data Metrics */}
            <View className="px-6 mb-6">
              <Text className="text-lg font-bold text-foreground mb-3">
                Soil Analysis Data
              </Text>
              <View className="flex-row flex-wrap gap-3">
                {/* Soil Moisture */}
                <View className="bg-card border border-border rounded-xl p-4 basis-[48%]">
                  <View className="flex-row items-center justify-between mb-2">
                    <Text className="text-muted-foreground text-sm">Moisture</Text>
                    <View
                      style={{
                        backgroundColor: getMoistureColor(soilMoisture),
                        paddingHorizontal: 8,
                        paddingVertical: 2,
                        borderRadius: 4
                      }}
                    >
                      <Text className="text-white text-xs font-semibold">
                        {soilMoisture < 30 ? "DRY" : soilMoisture < 60 ? "OPTIMAL" : "WET"}
                      </Text>
                    </View>
                  </View>
                  <Text className="text-foreground text-2xl font-bold">{soilMoisture.toFixed(1)}%</Text>
                </View>

                {/* Soil pH */}
                <View className="bg-card border border-border rounded-xl p-4 basis-[48%]">
                  <View className="flex-row items-center justify-between mb-2">
                    <Text className="text-muted-foreground text-sm">pH Level</Text>
                    <View
                      style={{
                        backgroundColor: getPHColor(soilPH),
                        paddingHorizontal: 8,
                        paddingVertical: 2,
                        borderRadius: 4
                      }}
                    >
                      <Text className="text-white text-xs font-semibold">
                        {soilPH < 6 ? "ACIDIC" : soilPH < 7.5 ? "NEUTRAL" : "ALKALINE"}
                      </Text>
                    </View>
                  </View>
                  <Text className="text-foreground text-2xl font-bold">{soilPH.toFixed(1)}</Text>
                </View>

                {/* Nitrogen (N) */}
                <View className="bg-card border border-border rounded-xl p-4 basis-[48%]">
                  <View className="flex-row items-center gap-2 mb-2">
                    <Text className="text-muted-foreground text-sm">Nitrogen (N)</Text>
                  </View>
                  <Text className="text-foreground text-2xl font-bold">{soilNitrogen} ppm</Text>
                  <View className="mt-2 bg-muted rounded-full h-2">
                    <View
                      className="bg-chart-2 rounded-full h-2"
                      style={{ width: `${soilNitrogen}%` }}
                    />
                  </View>
                </View>

                {/* Phosphorus (P) */}
                <View className="bg-card border border-border rounded-xl p-4 basis-[48%]">
                  <View className="flex-row items-center gap-2 mb-2">
                    <Text className="text-muted-foreground text-sm">Phosphorus (P)</Text>
                  </View>
                  <Text className="text-foreground text-2xl font-bold">{soilPhosphorus} ppm</Text>
                  <View className="mt-2 bg-muted rounded-full h-2">
                    <View
                      className="bg-chart-3 rounded-full h-2"
                      style={{ width: `${(soilPhosphorus / 80) * 100}%` }}
                    />
                  </View>
                </View>

                {/* Potassium (K) */}
                <View className="bg-card border border-border rounded-xl p-4 flex-1">
                  <View className="flex-row items-center gap-2 mb-2">
                    <Text className="text-muted-foreground text-sm">Potassium (K)</Text>
                  </View>
                  <Text className="text-foreground text-2xl font-bold">{soilPotassium} ppm</Text>
                  <View className="mt-2 bg-muted rounded-full h-2">
                    <View
                      className="bg-chart-4 rounded-full h-2"
                      style={{ width: `${(soilPotassium / 200) * 100}%` }}
                    />
                  </View>
                </View>
              </View>
            </View>

            {/* Mission Progress */}
            <View className="px-6 mb-6">
              <Text className="text-lg font-bold text-foreground mb-3">
                Mission Progress
              </Text>
              <View className="bg-card border border-border rounded-xl p-4">
                {/* Progress Bar */}
                <View className="mb-4">
                  <View className="flex-row items-center justify-between mb-2">
                    <Text className="text-muted-foreground text-sm">Survey Progress</Text>
                    <Text className="text-foreground font-bold">{coveragePercentage}%</Text>
                  </View>
                  <View className="bg-muted rounded-full h-3">
                    <LinearGradient
                      colors={["#10B981", "#059669"]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={{
                        width: `${coveragePercentage}%`,
                        height: 12,
                        borderRadius: 9999
                      }}
                    />
                  </View>
                </View>

                {/* Mission Stats */}
                <View className="flex-row flex-wrap gap-3">
                  <View className="flex-1 bg-muted rounded-lg p-3">
                    <Text className="text-muted-foreground text-xs mb-1">Waypoints</Text>
                    <Text className="text-foreground font-bold text-lg">
                      {waypointsCompleted}/{totalWaypoints}
                    </Text>
                  </View>
                  <View className="flex-1 bg-muted rounded-lg p-3">
                    <Text className="text-muted-foreground text-xs mb-1">Coverage</Text>
                    <Text className="text-foreground font-bold text-lg">
                      {coverageArea} ha
                    </Text>
                  </View>
                  <View className="flex-1 bg-muted rounded-lg p-3">
                    <Text className="text-muted-foreground text-xs mb-1">Grid Size</Text>
                    <Text className="text-foreground font-bold text-lg">
                      {gridSpacing}m
                    </Text>
                  </View>
                </View>

                {/* Mission Status */}
                <View className="mt-4 flex-row items-center gap-2">
                  <View
                    className={`w-2 h-2 rounded-full ${missionActive ? "bg-chart-2" : "bg-muted-foreground"}`}
                  />
                  <Text className="text-muted-foreground text-sm">
                    {missionActive ? "Mission Active" : "Mission Paused"}
                  </Text>
                </View>
              </View>
            </View>

            {/* Mission Controls */}
            <View className="px-6 mb-6">
              <Text className="text-lg font-bold text-foreground mb-3">
                Mission Controls
              </Text>
              <View className="flex-row gap-3">
                {!missionActive ? (
                  <TouchableOpacity
                    onPress={startMission}
                    className="flex-1 bg-chart-2 rounded-xl p-4 items-center"
                  >
                    <Play color="#fff" size={24} />
                    <Text className="text-white font-semibold mt-2">
                      Start Survey
                    </Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    onPress={stopMission}
                    className="flex-1 bg-destructive rounded-xl p-4 items-center"
                  >
                    <Square color="#fff" size={24} fill="#fff" />
                    <Text className="text-white font-semibold mt-2">
                      Stop Survey
                    </Text>
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  onPress={resetMission}
                  className="flex-1 bg-muted rounded-xl p-4 items-center"
                  disabled={missionActive}
                >
                  <RefreshCw
                    className={missionActive ? "text-muted-foreground" : "text-foreground"}
                    size={24}
                  />
                  <Text
                    className={`font-semibold mt-2 ${missionActive ? "text-muted-foreground" : "text-foreground"}`}
                  >
                    Reset
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Grid Configuration */}
            <View className="px-6 mb-6">
              <Text className="text-lg font-bold text-foreground mb-3">
                Survey Configuration
              </Text>
              <View className="bg-card border border-border rounded-xl p-4">
                <Text className="text-muted-foreground text-sm mb-3">
                  Grid Spacing: {gridSpacing}m
                </Text>
                <View className="flex-row gap-2">
                  <TouchableOpacity
                    onPress={() => setGridSpacing(Math.max(10, gridSpacing - 5))}
                    className="bg-muted px-4 py-2 rounded-lg"
                    disabled={missionActive}
                  >
                    <Text className={`font-semibold ${missionActive ? "text-muted-foreground" : "text-foreground"}`}>
                      - 5m
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => setGridSpacing(gridSpacing + 5)}
                    className="bg-muted px-4 py-2 rounded-lg"
                    disabled={missionActive}
                  >
                    <Text className={`font-semibold ${missionActive ? "text-muted-foreground" : "text-foreground"}`}>
                      + 5m
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => setGridSpacing(20)}
                    className="flex-1 bg-primary px-4 py-2 rounded-lg"
                    disabled={missionActive}
                  >
                    <Text className="text-primary-foreground font-semibold text-center">
                      Reset to 20m
                    </Text>
                  </TouchableOpacity>
                </View>
                <Text className="text-muted-foreground text-xs mt-2">
                  Smaller spacing = Higher resolution, more waypoints
                </Text>
              </View>
            </View>
          </>
        )}

        {/* Quick Navigation Section */}
        <View className="px-6 mb-6">
          <Text className="text-lg font-bold text-foreground mb-3">
            Quick Access
          </Text>
          <View className="gap-3">
            <TouchableOpacity
              onPress={() => router.push("/survey-data")}
              className="bg-card border border-border rounded-xl p-4 flex-row items-center justify-between"
            >
              <View className="flex-row items-center gap-3">
                <View className="bg-primary/20 p-3 rounded-lg">
                  <Database className="text-primary" size={24} />
                </View>
                <View>
                  <Text className="text-foreground font-semibold">
                    Survey Data
                  </Text>
                  <Text className="text-muted-foreground text-sm">
                    View stored soil surveys
                  </Text>
                </View>
              </View>
              <ArrowRight
                className="text-muted-foreground"
                size={20}
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push("/preflight")}
              className="bg-card border border-border rounded-xl p-4 flex-row items-center justify-between"
            >
              <View className="flex-row items-center gap-3">
                <View className="bg-chart-2/20 p-3 rounded-lg">
                  <Activity className="text-chart-2" size={24} />
                </View>
                <View>
                  <Text className="text-foreground font-semibold">
                    Pre-Flight Check
                  </Text>
                  <Text className="text-muted-foreground text-sm">
                    System diagnostics
                  </Text>
                </View>
              </View>
              <ArrowRight
                className="text-muted-foreground"
                size={20}
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push("/map")}
              className="bg-card border border-border rounded-xl p-4 flex-row items-center justify-between"
            >
              <View className="flex-row items-center gap-3">
                <View className="bg-chart-1/20 p-3 rounded-lg">
                  <MapPin className="text-chart-1" size={24} />
                </View>
                <View>
                  <Text className="text-foreground font-semibold">
                    Map View
                  </Text>
                  <Text className="text-muted-foreground text-sm">
                    Live tracking & geofencing
                  </Text>
                </View>
              </View>
              <ArrowRight
                className="text-muted-foreground"
                size={20}
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push("/history")}
              className="bg-card border border-border rounded-xl p-4 flex-row items-center justify-between"
            >
              <View className="flex-row items-center gap-3">
                <View className="bg-chart-4/20 p-3 rounded-lg">
                  <Activity className="text-chart-4" size={24} />
                </View>
                <View>
                  <Text className="text-foreground font-semibold">
                    Flight History
                  </Text>
                  <Text className="text-muted-foreground text-sm">
                    Logs & analytics
                  </Text>
                </View>
              </View>
              <ArrowRight
                className="text-muted-foreground"
                size={20}
              />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
