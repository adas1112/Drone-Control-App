# Dual Virtual Joystick System Documentation

## Overview

A professional-grade dual virtual joystick control system for drone flight control, featuring smooth touch gestures, circular movement boundaries, auto-centering, dead-zone handling, adjustable sensitivity, and real-time normalized output values.

## Features

### ✅ Core Functionality
- **Dual Joystick Control**: Independent left and right joysticks
- **Smooth Touch Gestures**: Natural pan responder with fluid animations
- **Circular Boundaries**: Movement constrained to circular joystick area
- **Auto-Centering**: Springs back to center on release
- **Dead Zone**: Configurable dead zone to prevent drift (default 15%)
- **Adjustable Sensitivity**: Sensitivity multiplier (0.5x to 2.0x)
- **Diagonal Movement**: Full 360° control with accurate angle calculation
- **Normalized Output**: Values between -1.0 and +1.0

### 🎮 Control Mapping

#### Left Joystick (Cyan)
- **Y-axis (Vertical)**: Throttle (Altitude Control)
  - Up (+1.0): Ascend
  - Down (-1.0): Descend
  - Center (0.0): Hover
- **X-axis (Horizontal)**: Yaw (Rotation)
  - Right (+1.0): Rotate clockwise
  - Left (-1.0): Rotate counter-clockwise
  - Center (0.0): No rotation

#### Right Joystick (Green)
- **Y-axis (Vertical)**: Pitch (Forward/Backward)
  - Up (+1.0): Move forward
  - Down (-1.0): Move backward
  - Center (0.0): No movement
- **X-axis (Horizontal)**: Roll (Left/Right Tilt)
  - Right (+1.0): Tilt right / move right
  - Left (-1.0): Tilt left / move left
  - Center (0.0): Level

### 🎨 Theme Support
- **Light Mode**: Optimized colors for light backgrounds
- **Dark Mode**: Optimized colors for dark backgrounds
- **Automatic Detection**: Uses system color scheme
- **Disabled State**: Visual feedback when controls are disabled

### 🔒 Safety Features
- **Auto-disable**: When drone is disconnected
- **Visual Feedback**: Clear disabled overlay with warning message
- **State Management**: Prevents control input when not connected
- **Real-time Display**: Live control values shown in dashboard

## Components

### 1. VirtualJoystick Component

**File**: `components/VirtualJoystick.tsx`

#### Props

```typescript
interface VirtualJoystickProps {
  size?: number;              // Diameter of joystick base (default: 140)
  stickSize?: number;         // Diameter of stick (default: 60)
  color?: string;             // Primary color (default: '#06B6D4')
  disabled?: boolean;         // Disable joystick (default: false)
  deadZone?: number;          // Dead zone radius 0-1 (default: 0.15)
  sensitivity?: number;       // Sensitivity multiplier (default: 1.0)
  onMove?: (position: JoystickPosition) => void;
  onRelease?: () => void;
  label?: string;             // Label above joystick
  theme?: 'light' | 'dark';   // Theme (default: 'dark')
}

interface JoystickPosition {
  x: number;  // Normalized -1 to +1
  y: number;  // Normalized -1 to +1
}