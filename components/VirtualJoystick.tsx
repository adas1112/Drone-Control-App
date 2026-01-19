import React, { useRef, useState, useCallback } from 'react';
import { View, PanResponder, Animated, StyleSheet } from 'react-native';
import { Text } from 'react-native';

export interface JoystickPosition {
  x: number; // Normalized -1 to +1
  y: number; // Normalized -1 to +1
}

export interface VirtualJoystickProps {
  size?: number; // Diameter of joystick base
  stickSize?: number; // Diameter of the stick
  color?: string; // Primary color
  disabled?: boolean; // Disable joystick
  deadZone?: number; // Dead zone radius (0-1)
  sensitivity?: number; // Sensitivity multiplier (0.5-2)
  onMove?: (position: JoystickPosition) => void;
  onRelease?: () => void;
  label?: string; // Label for the joystick
  theme?: 'light' | 'dark';
}

export const VirtualJoystick: React.FC<VirtualJoystickProps> = ({
  size = 140,
  stickSize = 60,
  color = '#06B6D4', // cyan-500
  disabled = false,
  deadZone = 0.15,
  sensitivity = 1.0,
  onMove,
  onRelease,
  label,
  theme = 'dark',
}) => {
  const pan = useRef(new Animated.ValueXY()).current;
  const [isActive, setIsActive] = useState(false);

  const maxDistance = (size - stickSize) / 2;

  const normalizeValue = useCallback(
    (value: number, max: number): number => {
      let normalized = (value / max) * sensitivity;
      
      // Apply dead zone
      if (Math.abs(normalized) < deadZone) {
        normalized = 0;
      } else {
        // Scale from deadZone to 1
        const sign = normalized > 0 ? 1 : -1;
        normalized = sign * ((Math.abs(normalized) - deadZone) / (1 - deadZone));
      }
      
      // Clamp between -1 and 1
      return Math.max(-1, Math.min(1, normalized));
    },
    [deadZone, sensitivity]
  );

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !disabled,
      onMoveShouldSetPanResponder: () => !disabled,
      
      onPanResponderGrant: () => {
        setIsActive(true);
        pan.setOffset({
          x: (pan.x as any)._value,
          y: (pan.y as any)._value,
        });
      },

      onPanResponderMove: (_, gesture) => {
        if (disabled) return;

        let { dx, dy } = gesture;
        
        // Calculate distance from center
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // Limit movement to circular boundary
        if (distance > maxDistance) {
          const angle = Math.atan2(dy, dx);
          dx = Math.cos(angle) * maxDistance;
          dy = Math.sin(angle) * maxDistance;
        }

        pan.setValue({ x: dx, y: dy });

        // Normalize and send values
        const normalizedX = normalizeValue(dx, maxDistance);
        const normalizedY = normalizeValue(-dy, maxDistance); // Invert Y for intuitive up/down

        onMove?.({ x: normalizedX, y: normalizedY });
      },

      onPanResponderRelease: () => {
        setIsActive(false);
        pan.flattenOffset();
        
        // Animate back to center
        Animated.spring(pan, {
          toValue: { x: 0, y: 0 },
          useNativeDriver: false,
          tension: 100,
          friction: 10,
        }).start();

        onRelease?.();
      },
    })
  ).current;

  const baseColor = disabled 
    ? (theme === 'dark' ? 'rgba(100, 116, 139, 0.3)' : 'rgba(203, 213, 225, 0.5)')
    : (theme === 'dark' ? 'rgba(51, 65, 85, 0.8)' : 'rgba(241, 245, 249, 0.9)');
  
  const stickColor = disabled
    ? (theme === 'dark' ? 'rgba(100, 116, 139, 0.5)' : 'rgba(203, 213, 225, 0.7)')
    : isActive
    ? color
    : (theme === 'dark' ? 'rgba(148, 163, 184, 0.9)' : 'rgba(100, 116, 139, 0.8)');

  const borderColor = disabled
    ? (theme === 'dark' ? 'rgba(71, 85, 105, 0.3)' : 'rgba(203, 213, 225, 0.5)')
    : isActive
    ? color
    : (theme === 'dark' ? 'rgba(71, 85, 105, 0.6)' : 'rgba(148, 163, 184, 0.5)');

  return (
    <View style={styles.container}>
      {label && (
        <Text
          style={[
            styles.label,
            {
              color: disabled
                ? theme === 'dark' ? 'rgba(148, 163, 184, 0.5)' : 'rgba(148, 163, 184, 0.7)'
                : theme === 'dark' ? '#F8FAFC' : '#0F172A',
            },
          ]}
        >
          {label}
        </Text>
      )}
      <View
        style={[
          styles.base,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: baseColor,
            borderColor: borderColor,
            borderWidth: 2,
          },
        ]}
      >
        {/* Center crosshair */}
        <View style={styles.crosshair}>
          <View
            style={[
              styles.crosshairLine,
              {
                width: size * 0.15,
                height: 1,
                backgroundColor: borderColor,
              },
            ]}
          />
          <View
            style={[
              styles.crosshairLine,
              {
                width: 1,
                height: size * 0.15,
                backgroundColor: borderColor,
              },
            ]}
          />
        </View>

        {/* Dead zone circle */}
        <View
          style={[
            styles.deadZone,
            {
              width: size * deadZone * 2,
              height: size * deadZone * 2,
              borderRadius: size * deadZone,
              borderColor: borderColor,
              borderWidth: 1,
              opacity: 0.3,
            },
          ]}
        />

        {/* Animated stick */}
        <Animated.View
          {...panResponder.panHandlers}
          style={[
            styles.stick,
            {
              width: stickSize,
              height: stickSize,
              borderRadius: stickSize / 2,
              backgroundColor: stickColor,
              borderColor: borderColor,
              borderWidth: 3,
              transform: [{ translateX: pan.x }, { translateY: pan.y }],
              shadowColor: isActive ? color : '#000',
              shadowOpacity: isActive ? 0.6 : 0.3,
              shadowRadius: isActive ? 10 : 5,
              elevation: isActive ? 8 : 4,
            },
          ]}
        >
          {/* Inner dot */}
          <View
            style={[
              styles.innerDot,
              {
                width: stickSize * 0.3,
                height: stickSize * 0.3,
                borderRadius: stickSize * 0.15,
                backgroundColor: isActive ? '#FFF' : borderColor,
                opacity: 0.8,
              },
            ]}
          />
        </Animated.View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  base: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  crosshair: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  crosshairLine: {
    position: 'absolute',
  },
  deadZone: {
    position: 'absolute',
  },
  stick: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  innerDot: {
    position: 'absolute',
  },
});