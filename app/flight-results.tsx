import { useRouter } from "expo-router";
import {
    ArrowLeft,
    Clock,
    Euro,
    Plane,
    Star
} from "lucide-react-native";
import React, { useState } from "react";
import {
    Dimensions,
    ImageBackground,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const screenWidth = Dimensions.get("window").width;

// Mock flight data
const MOCK_FLIGHTS = [
  {
    id: "1",
    airline: "Lufthansa",
    departureTime: "08:45",
    arrivalTime: "11:20",
    duration: "2h 35m",
    stops: "Direktflug",
    price: 189,
    rating: 4.5,
    aircraft: "Airbus A320",
  },
  {
    id: "2",
    airline: "Eurowings",
    departureTime: "12:30",
    arrivalTime: "15:15",
    duration: "2h 45m",
    stops: "Direktflug",
    price: 149,
    rating: 4.2,
    aircraft: "Boeing 737",
  },
  {
    id: "3",
    airline: "Germanwings",
    departureTime: "16:20",
    arrivalTime: "19:05",
    duration: "2h 45m",
    stops: "Direktflug",
    price: 169,
    rating: 4.0,
    aircraft: "Airbus A319",
  },
  {
    id: "4",
    airline: "Air France",
    departureTime: "06:15",
    arrivalTime: "12:45",
    duration: "5h 30m",
    stops: "1 Zwischenstopp",
    price: 249,
    rating: 4.3,
    aircraft: "Airbus A350",
  },
  {
    id: "5",
    airline: "KLM Royal Dutch",
    departureTime: "14:30",
    arrivalTime: "17:20",
    duration: "3h 50m",
    stops: "Direktflug",
    price: 219,
    rating: 4.4,
    aircraft: "Boeing 737",
  },
];

export default function FlightResultsScreen() {
  const router = useRouter();
  const [selectedFlight, setSelectedFlight] = useState<string | null>(null);

  // Format date for display
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("de-DE", {
      weekday: "short",
      day: "numeric",
      month: "short",
    });
  };

  return (
    <SafeAreaView className="flex-1">
      <ImageBackground
        source={{
          uri: "https://images.unsplash.com/photo-1569336415962-a4bd9f69cd83?w=900&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NXx8ZmxpZ2h0JTIwcGxhbmV8ZW58MHx8MHx8fDA%3D",
        }}
        style={{ width: screenWidth, height: "100%" }}
        resizeMode="cover"
      >
        <View className="flex-1 bg-black/40">
          {/* Header */}
          <View className="flex-row items-center p-4 pt-6">
            <TouchableOpacity
              className="mr-4 bg-white/20 rounded-full p-2"
              onPress={() => router.back()}
            >
              <ArrowLeft color="#FFFFFF" size={20} />
            </TouchableOpacity>
            <View>
              <Text className="text-white text-lg font-bold">
                Flugsuche Ergebnisse
              </Text>
              <Text className="text-white/80 text-sm">
                Berlin (BER) → Frankfurt (FRA)
              </Text>
            </View>
          </View>

          {/* Results Summary */}
          <View className="bg-white/90 mx-4 rounded-xl p-4 mb-4">
            <View className="flex-row justify-between items-center">
              <View>
                <Text className="text-gray-800 font-bold text-base">
                  5 verfügbare Flüge
                </Text>
                <Text className="text-gray-600 text-xs">
                  Heute, 23. Dez 2024
                </Text>
              </View>
              <View className="bg-blue-500 px-3 py-1 rounded-lg">
                <Text className="text-white text-xs font-semibold">
                  Preis: €149–€249
                </Text>
              </View>
            </View>
          </View>

          {/* Flight Results List */}
          <ScrollView
            className="flex-1 px-4"
            showsVerticalScrollIndicator={false}
          >
            {MOCK_FLIGHTS.map((flight) => (
              <TouchableOpacity
                key={flight.id}
                className={`bg-white rounded-2xl mb-4 p-4 ${
                  selectedFlight === flight.id
                    ? "border-2 border-blue-500"
                    : "border border-gray-200"
                }`}
                onPress={() => setSelectedFlight(flight.id)}
                style={{
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.1,
                  shadowRadius: 4,
                  elevation: 3,
                }}
              >
                {/* Airline and Rating */}
                <View className="flex-row justify-between items-start mb-3">
                  <Text className="text-gray-800 font-bold text-base">
                    {flight.airline}
                  </Text>
                  <View className="flex-row items-center">
                    <Star color="#FBBF24" fill="#FBBF24" size={16} />
                    <Text className="text-gray-700 ml-1 text-sm">
                      {flight.rating}
                    </Text>
                  </View>
                </View>

                {/* Flight Details */}
                <View className="flex-row justify-between items-center mb-3">
                  <View className="items-center w-16">
                    <Text className="text-gray-800 font-bold text-lg">
                      {flight.departureTime}
                    </Text>
                    <Text className="text-gray-600 text-xs mt-1">BER</Text>
                  </View>

                  <View className="flex-1 items-center mx-2">
                    <View className="flex-row items-center w-full">
                      <View className="h-px bg-gray-300 flex-1" />
                      <Plane color="#374151" size={16} strokeWidth={1.5} />
                      <View className="h-px bg-gray-300 flex-1" />
                    </View>
                    <Text className="text-gray-600 text-xs mt-1">
                      {flight.duration}
                    </Text>
                    <Text className="text-gray-500 text-xs mt-1">
                      {flight.stops}
                    </Text>
                  </View>

                  <View className="items-center w-16">
                    <Text className="text-gray-800 font-bold text-lg">
                      {flight.arrivalTime}
                    </Text>
                    <Text className="text-gray-600 text-xs mt-1">FRA</Text>
                  </View>
                </View>

                {/* Aircraft and Price */}
                <View className="flex-row justify-between items-center">
                  <View className="flex-row items-center">
                    <Clock color="#9CA3AF" size={14} />
                    <Text className="text-gray-500 text-xs ml-1">
                      {flight.aircraft}
                    </Text>
                  </View>

                  <View className="flex-row items-center">
                    <Euro color="#10B981" size={16} />
                    <Text className="text-gray-800 font-bold text-lg">
                      {flight.price}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}

            {/* Additional Info */}
            <View className="bg-white/90 rounded-xl p-4 mb-6">
              <Text className="text-gray-800 font-bold text-base mb-2">
                Warum bei uns buchen?
              </Text>
              <View className="flex-row flex-wrap gap-2">
                <View className="bg-green-100 px-3 py-2 rounded-lg">
                  <Text className="text-green-700 text-xs font-semibold">
                    Kostenloser Umbuchungsservice
                  </Text>
                </View>
                <View className="bg-blue-100 px-3 py-2 rounded-lg">
                  <Text className="text-blue-700 text-xs font-semibold">
                    24/7 Kundensupport
                  </Text>
                </View>
                <View className="bg-purple-100 px-3 py-2 rounded-lg">
                  <Text className="text-purple-700 text-xs font-semibold">
                    Sichere Zahlung
                  </Text>
                </View>
              </View>
            </View>
          </ScrollView>

          {/* Book Button */}
          <View className="px-4 pb-4">
            <TouchableOpacity
              className={`rounded-xl py-4 flex-row items-center justify-center ${
                selectedFlight ? "bg-blue-500" : "bg-gray-300"
              }`}
              style={{
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.2,
                shadowRadius: 8,
                elevation: 5,
              }}
              disabled={!selectedFlight}
              onPress={() => {
                // Placeholder for booking action
                console.log("Booking flight:", selectedFlight);
              }}
            >
              <Text
                className={`font-bold text-base tracking-widest ${
                  selectedFlight ? "text-white" : "text-gray-500"
                }`}
              >
                {selectedFlight ? "FLUG BUCHEN" : "FLUG AUSWÄHLEN"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ImageBackground>
    </SafeAreaView>
  );
}
