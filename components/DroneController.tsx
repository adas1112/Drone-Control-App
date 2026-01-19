import { useColorScheme } from 'nativewind';
import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { JoystickPosition, VirtualJoystick } from './VirtualJoystick';

export interface DroneControlValues {
  throttle: number; // -1 to +1 (altitude: down to up)
  yaw: number; // -1 to +1 (rotation: left to right)
  pitch: number; // -1 to +1 (tilt: backward to forward)
  roll: number; // -1 to +1 (tilt: left to right)
}

export interface DroneControllerProps {
  disabled?: boolean;
  onControlChange?: (values: DroneControlValues) => void;
  sensitivity?: number;
  deadZone?: number;
  showValues?: boolean;
}

export const DroneController: React.FC<DroneControllerProps> = ({
  disabled = false,
  onControlChange,
  sensitivity = 1.0,
  deadZone = 0.15,
  showValues = true,
}) => {
  const { colorScheme } = useColorScheme();
  const theme = colorScheme ?? 'dark';

  const [controlValues, setControlValues] = useState<DroneControlValues>({
    throttle: 0,
    yaw: 0,
    pitch: 0,
    roll: 0,
  });

  // Left joystick: Throttle (Y-axis) and Yaw (X-axis)
  const handleLeftJoystick = useCallback(
    (position: JoystickPosition) => {
      const newValues = {
        ...controlValues,
        throttle: position.y, // Up/Down
        yaw: position.x, // Left/Right rotation
      };
      setControlValues(newValues);
      onControlChange?.(newValues);
    },
    [controlValues, onControlChange]
  );

  // Right joystick: Pitch (Y-axis) and Roll (X-axis)
  const handleRightJoystick = useCallback(
    (position: JoystickPosition) => {
      const newValues = {
        ...controlValues,
        pitch: position.y, // Forward/Backward
        roll: position.x, // Left/Right tilt
      };
      setControlValues(newValues);
      onControlChange?.(newValues);
    },
    [controlValues, onControlChange]
  );

  // Reset left joystick values
  const handleLeftRelease = useCallback(() => {
    const newValues = {
      ...controlValues,
      throttle: 0,
      yaw: 0,
    };
    setControlValues(newValues);
    onControlChange?.(newValues);
  }, [controlValues, onControlChange]);

  // Reset right joystick values
  const handleRightRelease = useCallback(() => {
    const newValues = {
      ...controlValues,
      pitch: 0,
      roll: 0,
    };
    setControlValues(newValues);
    onControlChange?.(newValues);
  }, [controlValues, onControlChange]);

  const formatValue = (value: number): string => {
    return value.toFixed(2).padStart(5, ' ');
  };

  const getValueColor = (value: number): string => {
    if (Math.abs(value) < 0.01) return theme === 'dark' ? '#94A3B8' : '#64748B';
    if (Math.abs(value) < 0.5) return '#10B981'; // green
    return '#F59E0B'; // orange
  };

  return (
    <View style={styles.container}>
      {/* Control Values Display */}
      {showValues && !disabled && (
        <View
          style={[
            styles.valuesContainer,
            {
              backgroundColor:
                theme === 'dark' ? 'rgba(30, 41, 59, 0.9)' : 'rgba(248, 250, 252, 0.9)',
              borderColor:
                theme === 'dark' ? 'rgba(51, 65, 85, 0.8)' : 'rgba(226, 232, 240, 0.8)',
            },
          ]}
        >
          <Text
            style={[
              styles.valuesTitle,
              { color: theme === 'dark' ? '#F8FAFC' : '#0F172A' },
            ]}
          >
            CONTROL VALUES
          </Text>
          <View style={styles.valuesGrid}>
            <View style={styles.valueItem}>
              <Text
                style={[
                  styles.valueLabel,
                  { color: theme === 'dark' ? '#94A3B8' : '#64748B' },
                ]}
              >
                THROTTLE
              </Text>
              <Text
                style={[
                  styles.valueNumber,
                  { color: getValueColor(controlValues.throttle) },
                ]}
              >
                {formatValue(controlValues.throttle)}
              </Text>
            </View>
            <View style={styles.valueItem}>
              <Text
                style={[
                  styles.valueLabel,
                  { color: theme === 'dark' ? '#94A3B8' : '#64748B' },
                ]}
              >
                YAW
              </Text>
              <Text
                style={[
                  styles.valueNumber,
                  { color: getValueColor(controlValues.yaw) },
                ]}
              >
                {formatValue(controlValues.yaw)}
              </Text>
            </View>
            <View style={styles.valueItem}>
              <Text
                style={[
                  styles.valueLabel,
                  { color: theme === 'dark' ? '#94A3B8' : '#64748B' },
                ]}
              >
                PITCH
              </Text>
              <Text
                style={[
                  styles.valueNumber,
                  { color: getValueColor(controlValues.pitch) },
                ]}
              >
                {formatValue(controlValues.pitch)}
              </Text>
            </View>
            <View style={styles.valueItem}>
              <Text
                style={[
                  styles.valueLabel,
                  { color: theme === 'dark' ? '#94A3B8' : '#64748B' },
                ]}
              >
                ROLL
              </Text>
              <Text
                style={[
                  styles.valueNumber,
                  { color: getValueColor(controlValues.roll) },
                ]}
              >
                {formatValue(controlValues.roll)}
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Disabled Overlay Message */}
      {disabled && (
        <View
          style={[
            styles.disabledOverlay,
            {
              backgroundColor:
                theme === 'dark' ? 'rgba(15, 23, 42, 0.95)' : 'rgba(248, 250, 252, 0.95)',
            },
          ]}
        >
          <Text
            style={[
              styles.disabledText,
              { color: theme === 'dark' ? '#94A3B8' : '#64748B' },
            ]}
          >
            ⚠️ CONTROLS DISABLED
          </Text>
          <Text
            style={[
              styles.disabledSubtext,
              { color: theme === 'dark' ? '#64748B' : '#94A3B8' },
            ]}
          >
            Connect drone to enable flight controls
          </Text>
        </View>
      )}

      {/* Joysticks Container */}
      <View style={styles.joysticksContainer}>
        {/* Left Joystick - Throttle & Yaw */}
        <View style={styles.joystickWrapper}>
          <VirtualJoystick
            size={140}
            stickSize={60}
            color="#06B6D4"
            disabled={disabled}
            deadZone={deadZone}
            sensitivity={sensitivity}
            onMove={handleLeftJoystick}
            onRelease={handleLeftRelease}
            label="THROTTLE / YAW"
            theme={theme}
          />
          <View style={styles.axisLabels}>
            <Text style={[styles.axisLabel, { color: theme === 'dark' ? '#64748B' : '#94A3B8' }]}>
              ← YAW →
            </Text>
            <Text style={[styles.axisLabel, { color: theme === 'dark' ? '#64748B' : '#94A3B8' }]}>
              ↑ THROTTLE ↓
            </Text>
          </View>
        </View>

        {/* Right Joystick - Pitch & Roll */}
        <View style={styles.joystickWrapper}>
          <VirtualJoystick
            size={140}
            stickSize={60}
            color="#10B981"
            disabled={disabled}
            deadZone={deadZone}
            sensitivity={sensitivity}
            onMove={handleRightJoystick}
            onRelease={handleRightRelease}
            label="PITCH / ROLL"
            theme={theme}
          />
          <View style={styles.axisLabels}>
            <Text style={[styles.axisLabel, { color: theme === 'dark' ? '#64748B' : '#94A3B8' }]}>
              ← ROLL →
            </Text>
            <Text style={[styles.axisLabel, { color: theme === 'dark' ? '#64748B' : '#94A3B8' }]}>
              ↑ PITCH ↓
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    width: '100%',
  },
  valuesContainer: {
    marginBottom: 20,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  valuesTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: 12,
    textAlign: 'center',
  },
  valuesGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  valueItem: {
    flex: 1,
    alignItems: 'center',
  },
  valueLabel: {
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  valueNumber: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'monospace',
  },
  disabledOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
  },
  disabledText: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 8,
  },
  disabledSubtext: {
    fontSize: 12,
    textAlign: 'center',
  },
  joysticksContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  joystickWrapper: {
    alignItems: 'center',
  },
  axisLabels: {
    marginTop: 12,
    alignItems: 'center',
    gap: 4,
  },
  axisLabel: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
});