import { ThemeToggle } from '@/components/ThemeToggle';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import {
    AlertCircle,
    ChevronLeft,
    Database,
    Droplets,
    FlaskConical,
    Leaf,
    MapPin,
    Trash2
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface SurveyRecord {
    id: string;
    timestamp: number;
    soilMoisture: number;
    soilPH: number;
    soilNitrogen: number;
    soilPhosphorus: number;
    soilPotassium: number;
    waypointsCompleted: number;
    totalWaypoints: number;
    coverageArea: number;
    gridSpacing: number;
}

const STORAGE_KEY = '@survey_data';

export default function SurveyDataScreen() {
    const router = useRouter();
    const [surveys, setSurveys] = useState<SurveyRecord[]>([]);
    const [loading, setLoading] = useState(true);

    // Load surveys from storage
    useEffect(() => {
        loadSurveys();
    }, []);

    const loadSurveys = async () => {
        try {
            const storedData = await AsyncStorage.getItem(STORAGE_KEY);
            if (storedData) {
                const parsedData = JSON.parse(storedData);
                // Sort by timestamp, most recent first
                const sortedData = parsedData.sort((a: SurveyRecord, b: SurveyRecord) => b.timestamp - a.timestamp);
                setSurveys(sortedData);
            }
        } catch (error) {
            console.error('Error loading surveys:', error);
            Alert.alert('Error', 'Failed to load survey data');
        } finally {
            setLoading(false);
        }
    };

    const deleteSurvey = async (id: string) => {
        Alert.alert(
            'Delete Survey',
            'Are you sure you want to delete this survey record?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            const updatedSurveys = surveys.filter(survey => survey.id !== id);
                            await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedSurveys));
                            setSurveys(updatedSurveys);
                        } catch (error) {
                            console.error('Error deleting survey:', error);
                            Alert.alert('Error', 'Failed to delete survey');
                        }
                    }
                }
            ]
        );
    };

    const formatDate = (timestamp: number) => {
        const date = new Date(timestamp);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getMoistureColor = (moisture: number) => {
        if (moisture < 30) return '#EF4444'; // Red - Dry
        if (moisture < 60) return '#10B981'; // Green - Optimal
        return '#3B82F6'; // Blue - Wet
    };

    const getPHColor = (ph: number) => {
        if (ph < 6) return '#F97316'; // Orange - Acidic
        if (ph < 7.5) return '#10B981'; // Green - Neutral/Optimal
        return '#3B82F6'; // Blue - Alkaline
    };

    if (loading) {
        return (
            <SafeAreaView className="flex-1 bg-background items-center justify-center">
                <ActivityIndicator size="large" color="#3B82F6" />
                <Text className="text-foreground mt-4">Loading survey data...</Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-background">
            {/* Header */}
            <View className="px-6 py-4 flex-row items-center justify-between border-b border-border">
                <View className="flex-row items-center gap-3">
                    <TouchableOpacity onPress={() => router.back()}>
                        <ChevronLeft className="text-foreground" size={24} />
                    </TouchableOpacity>
                    <View>
                        <Text className="text-xl font-bold text-foreground">Survey Data</Text>
                        <Text className="text-sm text-muted-foreground">
                            {surveys.length} {surveys.length === 1 ? 'record' : 'records'} stored
                        </Text>
                    </View>
                </View>
                <ThemeToggle />
            </View>

            <ScrollView className="flex-1">
                {surveys.length === 0 ? (
                    // Empty State
                    <View className="flex-1 items-center justify-center p-12">
                        <View className="bg-muted p-6 rounded-full mb-4">
                            <Database className="text-muted-foreground" size={48} />
                        </View>
                        <Text className="text-foreground text-xl font-bold text-center mb-2">
                            No Survey Data
                        </Text>
                        <Text className="text-muted-foreground text-center mb-6">
                            Complete a soil mapping survey to see data here
                        </Text>
                        <TouchableOpacity
                            onPress={() => router.back()}
                            className="bg-primary px-6 py-3 rounded-xl"
                        >
                            <Text className="text-primary-foreground font-semibold">
                                Start a Survey
                            </Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    // Survey List
                    <View className="p-6 gap-4">
                        {surveys.map((survey) => (
                            <View
                                key={survey.id}
                                className="bg-card border border-border rounded-2xl overflow-hidden"
                            >
                                {/* Survey Header */}
                                <View className="bg-primary/10 px-4 py-3 flex-row items-center justify-between border-b border-border">
                                    <View className="flex-row items-center gap-2">
                                        <Database className="text-primary" size={20} />
                                        <View>
                                            <Text className="text-foreground font-semibold">
                                                Survey #{survey.id.slice(0, 8)}
                                            </Text>
                                            <Text className="text-muted-foreground text-xs">
                                                {formatDate(survey.timestamp)}
                                            </Text>
                                        </View>
                                    </View>
                                    <TouchableOpacity
                                        onPress={() => deleteSurvey(survey.id)}
                                        className="bg-destructive/10 p-2 rounded-lg"
                                    >
                                        <Trash2 className="text-destructive" size={18} />
                                    </TouchableOpacity>
                                </View>

                                {/* Soil Data */}
                                <View className="p-4">
                                    <Text className="text-foreground font-semibold mb-3">Soil Analysis</Text>
                                    <View className="flex-row flex-wrap gap-3 mb-4">
                                        {/* Moisture */}
                                        <View className="bg-background rounded-xl p-3 basis-[48%] border border-border">
                                            <View className="flex-row items-center justify-between mb-2">
                                                <View className="flex-row items-center gap-2">
                                                    <Droplets className="text-chart-1" size={16} />
                                                    <Text className="text-muted-foreground text-xs">Moisture</Text>
                                                </View>
                                                <View
                                                    style={{
                                                        backgroundColor: getMoistureColor(survey.soilMoisture),
                                                        paddingHorizontal: 6,
                                                        paddingVertical: 2,
                                                        borderRadius: 4
                                                    }}
                                                >
                                                    <Text className="text-white text-xs font-semibold">
                                                        {survey.soilMoisture < 30 ? 'DRY' : survey.soilMoisture < 60 ? 'OPT' : 'WET'}
                                                    </Text>
                                                </View>
                                            </View>
                                            <Text className="text-foreground text-xl font-bold">
                                                {survey.soilMoisture.toFixed(1)}%
                                            </Text>
                                        </View>

                                        {/* pH */}
                                        <View className="bg-background rounded-xl p-3 basis-[48%] border border-border">
                                            <View className="flex-row items-center justify-between mb-2">
                                                <View className="flex-row items-center gap-2">
                                                    <FlaskConical className="text-chart-2" size={16} />
                                                    <Text className="text-muted-foreground text-xs">pH Level</Text>
                                                </View>
                                                <View
                                                    style={{
                                                        backgroundColor: getPHColor(survey.soilPH),
                                                        paddingHorizontal: 6,
                                                        paddingVertical: 2,
                                                        borderRadius: 4
                                                    }}
                                                >
                                                    <Text className="text-white text-xs font-semibold">
                                                        {survey.soilPH < 6 ? 'ACID' : survey.soilPH < 7.5 ? 'NEUT' : 'ALK'}
                                                    </Text>
                                                </View>
                                            </View>
                                            <Text className="text-foreground text-xl font-bold">
                                                {survey.soilPH.toFixed(1)}
                                            </Text>
                                        </View>

                                        {/* NPK Values */}
                                        <View className="bg-background rounded-xl p-3 flex-1 border border-border">
                                            <View className="flex-row items-center gap-2 mb-2">
                                                <Leaf className="text-chart-2" size={16} />
                                                <Text className="text-muted-foreground text-xs">N-P-K (ppm)</Text>
                                            </View>
                                            <Text className="text-foreground text-lg font-bold">
                                                {survey.soilNitrogen} - {survey.soilPhosphorus} - {survey.soilPotassium}
                                            </Text>
                                        </View>
                                    </View>

                                    {/* Mission Statistics */}
                                    <Text className="text-foreground font-semibold mb-3">Mission Statistics</Text>
                                    <View className="flex-row flex-wrap gap-3">
                                        <View className="bg-background rounded-xl p-3 basis-[48%] border border-border">
                                            <View className="flex-row items-center gap-2 mb-1">
                                                <MapPin className="text-chart-3" size={14} />
                                                <Text className="text-muted-foreground text-xs">Waypoints</Text>
                                            </View>
                                            <Text className="text-foreground font-bold">
                                                {survey.waypointsCompleted}/{survey.totalWaypoints}
                                            </Text>
                                        </View>

                                        <View className="bg-background rounded-xl p-3 basis-[48%] border border-border">
                                            <Text className="text-muted-foreground text-xs mb-1">Coverage</Text>
                                            <Text className="text-foreground font-bold">
                                                {survey.coverageArea} ha
                                            </Text>
                                        </View>

                                        <View className="bg-background rounded-xl p-3 flex-1 border border-border">
                                            <Text className="text-muted-foreground text-xs mb-1">Grid Spacing</Text>
                                            <Text className="text-foreground font-bold">
                                                {survey.gridSpacing}m
                                            </Text>
                                        </View>
                                    </View>
                                </View>
                            </View>
                        ))}
                    </View>
                )}
            </ScrollView>

            {/* Info Banner */}
            {surveys.length > 0 && (
                <View className="mx-6 mb-6 bg-primary/10 border border-primary/30 rounded-xl p-3">
                    <View className="flex-row items-center gap-2">
                        <AlertCircle className="text-primary" size={18} />
                        <Text className="text-primary text-sm flex-1">
                            Survey data is stored locally on your device
                        </Text>
                    </View>
                </View>
            )}
        </SafeAreaView>
    );
}
