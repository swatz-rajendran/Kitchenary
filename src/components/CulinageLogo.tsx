import React from 'react'
import { View, StyleSheet } from 'react-native'
import { Svg, Circle, Defs, LinearGradient, Stop, G, Ellipse, Polygon, Rect, Text, Filter, FeDropShadow } from 'react-native-svg'

interface CulinageLogoProps {
  size?: number
  style?: any
  variant?: 'full' | 'icon' | 'inline'
}

export const CulinageLogo: React.FC<CulinageLogoProps> = ({ size = 120, style, variant = 'full' }) => {
  if (variant === 'icon' || variant === 'inline') {
    // Simple chef hat icon for inline use or small icon
    const iconSize = size
    return (
      <View style={[styles.container, style]}>
        <Svg width={iconSize} height={iconSize} viewBox="0 0 32 32">
          {/* Simple chef hat outline */}
          <G stroke="#00CED1" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            {/* Hat base */}
            <Ellipse cx="16" cy="22" rx="8" ry="3" />
            {/* Hat top */}
            <Polygon points="8,22 10,14 16,10 22,14 24,22" />
            {/* Hat stripe */}
            <Rect x="8" y="20" width="16" height="1" fill="#00CED1" />
          </G>
        </Svg>
      </View>
    )
  }

  // Full logo for original large display
  return (
    <View style={[styles.container, style]}>
      <Svg width={size} height={size} viewBox="0 0 512 512">
        <Defs>
          <LinearGradient id="bgGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#FFE5D9" stopOpacity={1} />
            <Stop offset="100%" stopColor="#FF6B35" stopOpacity={1} />
          </LinearGradient>

          <Filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
            <FeDropShadow dx="2" dy="4" stdDeviation="3" floodColor="#00000040" />
          </Filter>
        </Defs>

        {/* Background */}
        <Circle cx="256" cy="256" r="256" fill="url(#bgGradient)" />

        {/* Chef's hat */}
        <G transform="translate(256, 180)" filter="url(#shadow)">
          <Ellipse cx="0" cy="20" rx="45" ry="15" fill="#FFFFFF" stroke="#333" strokeWidth="2" />
          <Polygon
            points="-35,20 -25,-10 0,-25 25,-10 35,20"
            fill="#FFFFFF"
            stroke="#333"
            strokeWidth="2"
          />
          <Rect x="-35" y="15" width="70" height="4" fill="#FF6B35" />
        </G>

        {/* Recipe book */}
        <G transform="translate(256, 300)">
          <Rect x="-8" y="-40" width="16" height="80" fill="#8B4513" rx="2" />
          <Rect x="-60" y="-35" width="50" height="70" fill="#FFFFFF" stroke="#DDD" strokeWidth="1" rx="2" />
          <Rect x="10" y="-35" width="50" height="70" fill="#FFFFFF" stroke="#DDD" strokeWidth="1" rx="2" />

          {/* Recipe lines on left page */}
          <Rect x="-55" y="-25" width="20" height="1" fill="#999" />
          <Rect x="-55" y="-15" width="15" height="1" fill="#999" />
          <Rect x="-55" y="-5" width="25" height="1" fill="#999" />
          <Rect x="-55" y="5" width="30" height="1" fill="#999" />
          <Rect x="-55" y="15" width="20" height="1" fill="#999" />
          <Rect x="-55" y="25" width="15" height="1" fill="#999" />

          {/* Recipe lines on right page */}
          <Rect x="15" y="-25" width="25" height="1" fill="#999" />
          <Rect x="15" y="-15" width="20" height="1" fill="#999" />
          <Rect x="15" y="-5" width="15" height="1" fill="#999" />
          <Rect x="15" y="5" width="35" height="1" fill="#999" />
          <Rect x="15" y="15" width="25" height="1" fill="#999" />
          <Rect x="15" y="25" width="10" height="1" fill="#999" />
        </G>

        {/* App name */}
        <Text
          x="256"
          y="420"
          textAnchor="middle"
          fontFamily="Arial, sans-serif"
          fontSize="36"
          fontWeight="bold"
          fill="#333"
        >
          Kitchenary
        </Text>

        {/* Tagline */}
        <Text
          x="256"
          y="450"
          textAnchor="middle"
          fontFamily="Arial, sans-serif"
          fontSize="14"
          fill="#666"
        >
          Your Recipe Collection
        </Text>
      </Svg>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
})
