import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { Gradients } from '../../constants/theme';

interface TempleAtmosphereBackdropProps {
  isDark?: boolean;
}

/**
 * Serene, physical Warm Temple Ivory & Saffron Gold ambient sanctuary surface.
 * Uses soft natural gradient falloff and warm golden light rather than wireframe lines or waves.
 */
export const TempleAtmosphereBackdrop: React.FC<TempleAtmosphereBackdropProps> = ({
  isDark = false,
}) => {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={isDark ? [...Gradients.darkBackdrop] : [...Gradients.ivoryBackdrop]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Soft natural sanctuary spotlight behind the Mala */}
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 400 800"
        preserveAspectRatio="xMidYMid slice"
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      >
        <Defs>
          <RadialGradient id="sanctuarySpotlight" cx="50%" cy="44%" r="48%">
            <Stop
              offset="0%"
              stopColor={isDark ? '#D97B24' : '#FFFDF9'}
              stopOpacity={isDark ? 0.12 : 0.85}
            />
            <Stop
              offset="55%"
              stopColor={isDark ? '#8C4A12' : '#FBEBD1'}
              stopOpacity={isDark ? 0.05 : 0.35}
            />
            <Stop
              offset="100%"
              stopColor={isDark ? '#14100A' : '#F2E4CE'}
              stopOpacity={0}
            />
          </RadialGradient>
        </Defs>
        <Circle cx={200} cy={352} r={240} fill="url(#sanctuarySpotlight)" />
      </Svg>
    </View>
  );
};
