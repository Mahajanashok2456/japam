import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient as SvgLinearGradient,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg';
import { useTranslation } from 'react-i18next';
import { Colors, Gradients, Spacing, Typography } from '../../constants/theme';
import { SacredLotusCrown } from './SacredLotusCrown';
import { SacredLotusMandala } from './SacredLotusMandala';

interface MalaLoopProps {
  currentBead: number;
  totalBeads: number;
  currentRound: number;
  totalRounds: number;
  scriptText: string;
  scriptFont?: string;
  isEyesClosed?: boolean;
  size?: number;
  onTap: () => void;
  onPressRounds?: () => void;
}

export const MalaLoop: React.FC<MalaLoopProps> = ({
  currentBead,
  totalBeads = 108,
  currentRound = 1,
  totalRounds = 5,
  scriptText,
  scriptFont,
  isEyesClosed = false,
  size = 340,
  onTap,
  onPressRounds,
}) => {
  const { t } = useTranslation();

  // ViewBox gives generous headroom above the ring for the sculpted Lotus Flower Crown
  const vbWidth = 360;
  const vbHeight = 396;
  const vbCenterX = 180;
  const vbCenterY = 216;
  const loopRadius = 138;
  const guruBeadY = vbCenterY - loopRadius; // 78
  const count = totalBeads > 0 ? totalBeads : 108;

  const beads = useMemo(() => {
    const angularGap = 0.25; // clean cradle gap for the Guru/Meru bead at 12 o'clock
    const startAngle = -Math.PI / 2 + angularGap / 2;
    const endAngle = Math.PI * 1.5 - angularGap / 2;
    const step = (endAngle - startAngle) / Math.max(1, count - 1);
    const quarterStep = Math.round(count / 4);

    return Array.from({ length: count }).map((_, index) => {
      const angle = startAngle + index * step;
      const bx = vbCenterX + loopRadius * Math.cos(angle);
      const by = vbCenterY + loopRadius * Math.sin(angle);
      const beadNumber = index + 1;
      const isCompleted = beadNumber <= currentBead;
      const isLead = beadNumber === currentBead;
      const isQuarterMarker =
        count >= 28 &&
        quarterStep > 0 &&
        (beadNumber === quarterStep ||
          beadNumber === quarterStep * 2 ||
          beadNumber === quarterStep * 3);

      return {
        index,
        beadNumber,
        bx,
        by,
        angle,
        isCompleted,
        isLead,
        isQuarterMarker,
      };
    });
  }, [count, currentBead]);

  const svgHeight = (size * vbHeight) / vbWidth;
  const centerYOffset = (vbCenterY / vbHeight) * svgHeight;
  const innerDiskDiameter = size * 0.595;
  const mandalaSize = size * 1.28;

  return (
    <View style={[styles.container, { width: size, height: svgHeight }]}>
      {/* Radiant Multi-Petal Sacred Lotus Mandala Behind the Mala */}
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: centerYOffset - mandalaSize / 2,
          left: (size - mandalaSize) / 2,
          width: mandalaSize,
          height: mandalaSize,
        }}
      >
        <SacredLotusMandala size={mandalaSize} isDark={isEyesClosed} />
      </View>

      {/* SVG 108-Bead Rudraksha Mala & Sculpted Lotus Blossom Crown */}
      <Svg
        width={size}
        height={svgHeight}
        viewBox={`0 0 ${vbWidth} ${vbHeight}`}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      >
        <Defs>
          {/* Warm ambient halo behind Mala */}
          <RadialGradient id="malaWarmHalo" cx="50%" cy="50%" r="50%">
            <Stop
              offset="0%"
              stopColor={isEyesClosed ? '#E89B3C' : '#FFFDF8'}
              stopOpacity={isEyesClosed ? 0.1 : 0.7}
            />
            <Stop
              offset="72%"
              stopColor={isEyesClosed ? '#6E3B10' : '#F4DFC0'}
              stopOpacity={isEyesClosed ? 0.06 : 0.28}
            />
            <Stop offset="100%" stopColor="#FFF8EE" stopOpacity={0} />
          </RadialGradient>

          {/* Silk Sutra Cord */}
          <SvgLinearGradient id="sutraCord" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#C97629" />
            <Stop offset="50%" stopColor="#8B3A14" />
            <Stop offset="100%" stopColor="#5D220A" />
          </SvgLinearGradient>

          {/* Pending Natural 5-Mukhi Rudraksha Wood Bead */}
          <RadialGradient id="rudrakshaNatural" cx="34%" cy="30%" rx="70%" ry="70%">
            <Stop offset="0%" stopColor="#D7A778" />
            <Stop offset="26%" stopColor="#9C6034" />
            <Stop offset="66%" stopColor="#653517" />
            <Stop offset="92%" stopColor="#3B1B09" />
            <Stop offset="100%" stopColor="#261004" />
          </RadialGradient>

          {/* Chanted / Consecrated Radiant Saffron-Amber Bead */}
          <RadialGradient id="rudrakshaChanted" cx="32%" cy="28%" rx="72%" ry="72%">
            <Stop offset="0%" stopColor="#FFF3D6" />
            <Stop offset="22%" stopColor="#F5A13B" />
            <Stop offset="58%" stopColor="#D45B12" />
            <Stop offset="88%" stopColor="#852D04" />
            <Stop offset="100%" stopColor="#4A1501" />
          </RadialGradient>

          {/* Active Lead Bead with Golden Glow */}
          <RadialGradient id="rudrakshaLead" cx="30%" cy="28%" rx="74%" ry="74%">
            <Stop offset="0%" stopColor="#FFFFFF" />
            <Stop offset="20%" stopColor="#FFE08C" />
            <Stop offset="52%" stopColor="#F08319" />
            <Stop offset="85%" stopColor="#B03E06" />
            <Stop offset="100%" stopColor="#5C1B00" />
          </RadialGradient>

          {/* Antique Brass Quarter Spacer Bead (27 / 54 / 81) */}
          <RadialGradient id="brassMarker" cx="32%" cy="28%" rx="72%" ry="72%">
            <Stop offset="0%" stopColor="#FFF8D8" />
            <Stop offset="30%" stopColor="#ECC064" />
            <Stop offset="75%" stopColor="#A97416" />
            <Stop offset="100%" stopColor="#5C3B04" />
          </RadialGradient>
        </Defs>

        {/* Soft halo behind the Mala */}
        <Circle cx={vbCenterX} cy={vbCenterY} r={172} fill="url(#malaWarmHalo)" />

        {/* Subtle physical cord shadow on ivory */}
        <Circle
          cx={vbCenterX}
          cy={vbCenterY + 1.5}
          r={loopRadius}
          fill="none"
          stroke="#2E1104"
          strokeOpacity={isEyesClosed ? 0.4 : 0.1}
          strokeWidth={3.2}
        />

        {/* Braided Silk Sutra Cord */}
        <Circle
          cx={vbCenterX}
          cy={vbCenterY}
          r={loopRadius}
          fill="none"
          stroke="url(#sutraCord)"
          strokeWidth={2.4}
        />

        {/* 108 Textured Rudraksha Beads */}
        <G id="malaBeads108">
          {beads.map((b) => {
            const angleDeg = (b.angle * 180) / Math.PI + 90;

            if (b.isLead) {
              const r = 5.3;
              return (
                <G key={b.index}>
                  {/* Saffron glow halo */}
                  <Circle
                    cx={b.bx}
                    cy={b.by}
                    r={r + 2.6}
                    fill="#EE7E1A"
                    opacity={0.28}
                  />
                  {/* Drop shadow */}
                  <Circle
                    cx={b.bx + 0.6}
                    cy={b.by + 1.1}
                    r={r}
                    fill="#3E1202"
                    opacity={0.38}
                  />
                  {/* Sphere */}
                  <Circle
                    cx={b.bx}
                    cy={b.by}
                    r={r}
                    fill="url(#rudrakshaLead)"
                    stroke="#FFF4DA"
                    strokeWidth={0.7}
                  />
                  {/* Subtle Rudraksha vertical mukhi groove */}
                  <Path
                    d={`M ${b.bx - 1.3} ${b.by - 3.6} Q ${b.bx - 2.1} ${b.by} ${b.bx - 1.3} ${b.by + 3.6}
                        M ${b.bx + 1.5} ${b.by - 3.4} Q ${b.bx + 2.2} ${b.by} ${b.bx + 1.5} ${b.by + 3.4}`}
                    stroke="#6B2204"
                    strokeWidth={0.55}
                    strokeOpacity={0.35}
                    fill="none"
                    transform={`rotate(${angleDeg}, ${b.bx}, ${b.by})`}
                  />
                  {/* Specular highlight */}
                  <Ellipse
                    cx={b.bx - 1.5}
                    cy={b.by - 1.6}
                    rx={1.6}
                    ry={1.05}
                    fill="#FFFFFF"
                    opacity={0.9}
                  />
                </G>
              );
            }

            if (b.isCompleted) {
              const r = b.isQuarterMarker ? 4.6 : 4.2;
              return (
                <G key={b.index}>
                  <Circle
                    cx={b.bx + 0.5}
                    cy={b.by + 0.8}
                    r={r}
                    fill="#381202"
                    opacity={0.28}
                  />
                  <Circle
                    cx={b.bx}
                    cy={b.by}
                    r={r}
                    fill={b.isQuarterMarker ? 'url(#brassMarker)' : 'url(#rudrakshaChanted)'}
                  />
                  <Path
                    d={`M ${b.bx - 1.1} ${b.by - 2.9} Q ${b.bx - 1.6} ${b.by} ${b.bx - 1.1} ${b.by + 2.9}
                        M ${b.bx + 1.2} ${b.by - 2.8} Q ${b.bx + 1.7} ${b.by} ${b.bx + 1.2} ${b.by + 2.8}`}
                    stroke="#5E1F04"
                    strokeWidth={0.5}
                    strokeOpacity={0.32}
                    fill="none"
                    transform={`rotate(${angleDeg}, ${b.bx}, ${b.by})`}
                  />
                  <Ellipse
                    cx={b.bx - 1.2}
                    cy={b.by - 1.3}
                    rx={1.3}
                    ry={0.85}
                    fill="#FFF7E6"
                    opacity={0.68}
                  />
                </G>
              );
            }

            const r = b.isQuarterMarker ? 4.3 : 3.95;
            return (
              <G key={b.index}>
                <Circle
                  cx={b.bx + 0.5}
                  cy={b.by + 0.8}
                  r={r}
                  fill="#1F0A02"
                  opacity={isEyesClosed ? 0.5 : 0.25}
                />
                <Circle
                  cx={b.bx}
                  cy={b.by}
                  r={r}
                  fill={b.isQuarterMarker ? 'url(#brassMarker)' : 'url(#rudrakshaNatural)'}
                />
                {/* Authentic Rudraksha mukhi ridge */}
                <Path
                  d={`M ${b.bx - 1.0} ${b.by - 2.7} Q ${b.bx - 1.5} ${b.by} ${b.bx - 1.0} ${b.by + 2.7}
                      M ${b.bx + 1.1} ${b.by - 2.6} Q ${b.bx + 1.6} ${b.by} ${b.bx + 1.1} ${b.by + 2.6}`}
                  stroke="#2B1206"
                  strokeWidth={0.5}
                  strokeOpacity={0.42}
                  fill="none"
                  transform={`rotate(${angleDeg}, ${b.bx}, ${b.by})`}
                />
                <Ellipse
                  cx={b.bx - 1.1}
                  cy={b.by - 1.2}
                  rx={1.1}
                  ry={0.75}
                  fill="#FFF2DF"
                  opacity={0.34}
                />
              </G>
            );
          })}
        </G>

        {/* Sculpted Multi-Petal Sacred Lotus Flower & Brass Guru Bead */}
        <SacredLotusCrown
          cx={vbCenterX}
          guruBeadY={guruBeadY}
          isDark={isEyesClosed}
        />
      </Svg>

      {/* Central Ivory & Gold Raised Medallion */}
      <Pressable
        onPress={onTap}
        style={({ pressed }) => [
          styles.centerDiskWrap,
          {
            width: innerDiskDiameter,
            height: innerDiskDiameter,
            borderRadius: innerDiskDiameter / 2,
            top: centerYOffset - innerDiskDiameter / 2,
            left: (size - innerDiskDiameter) / 2,
          },
          isEyesClosed ? styles.centerDiskShadowDark : styles.centerDiskShadowLight,
          pressed && styles.centerDiskPressed,
        ]}
      >
        <LinearGradient
          colors={isEyesClosed ? [...Gradients.darkDisc] : [...Gradients.ivoryDisc]}
          start={{ x: 0.2, y: 0 }}
          end={{ x: 0.8, y: 1 }}
          style={[
            styles.centerDiskGradient,
            {
              borderRadius: innerDiskDiameter / 2,
              borderColor: isEyesClosed
                ? 'rgba(236, 192, 100, 0.28)'
                : 'rgba(201, 150, 50, 0.45)',
            },
          ]}
        >
          {/* Single clean inner gold bevel ring */}
          <View
            pointerEvents="none"
            style={[
              styles.insetBevelRing,
              {
                width: innerDiskDiameter - 14,
                height: innerDiskDiameter - 14,
                borderRadius: (innerDiskDiameter - 14) / 2,
                borderColor: isEyesClosed
                  ? 'rgba(236, 192, 100, 0.14)'
                  : 'rgba(201, 150, 50, 0.22)',
              },
            ]}
          />

          {/* Centered Mantra Invocation */}
          <Text
            numberOfLines={1}
            ellipsizeMode="tail"
            style={[
              styles.scriptText,
              scriptFont ? { fontFamily: scriptFont } : undefined,
              isEyesClosed && styles.scriptTextEyesClosed,
            ]}
          >
            {scriptText}
          </Text>

          {/* Dominant Bead Count */}
          <Text
            style={[
              styles.beadCounterNumber,
              isEyesClosed && styles.beadCounterNumberEyesClosed,
            ]}
          >
            {currentBead}
          </Text>

          {/* OF 108 CHANTS */}
          <Text
            style={[
              styles.totalChantsLabel,
              isEyesClosed && styles.totalChantsLabelEyesClosed,
            ]}
          >
            {t('counter.ofChants', { total: count })}
          </Text>

          {/* Dots-only Round Progress Indicator */}
          <Pressable
            onPress={(e) => {
              if (onPressRounds) {
                e.stopPropagation();
                onPressRounds();
              } else {
                onTap();
              }
            }}
            hitSlop={6}
            style={({ pressed }) => [
              styles.roundBadge,
              isEyesClosed && styles.roundBadgeEyesClosed,
              pressed && onPressRounds ? { opacity: 0.78 } : undefined,
            ]}
          >
            <View style={styles.roundDotsRow}>
              {(() => {
                const dotCount = totalRounds <= 12 ? totalRounds : 10;
                const filledDots =
                  totalRounds <= 12
                    ? currentRound
                    : Math.max(1, Math.round((currentRound / totalRounds) * 10));
                return Array.from({ length: dotCount }).map((_, rIdx) => (
                  <View
                    key={rIdx}
                    style={[
                      styles.roundDot,
                      rIdx < filledDots ? styles.roundDotFilled : styles.roundDotEmpty,
                    ]}
                  />
                ));
              })()}
            </View>
          </Pressable>
        </LinearGradient>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  centerDiskWrap: {
    position: 'absolute',
  },
  centerDiskShadowLight: {
    shadowColor: '#4A1809',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.14,
    shadowRadius: 24,
    elevation: 9,
  },
  centerDiskShadowDark: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.48,
    shadowRadius: 22,
    elevation: 8,
  },
  centerDiskGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.sm,
    borderWidth: 1.5,
  },
  centerDiskPressed: {
    transform: [{ scale: 0.985 }],
    opacity: 0.95,
  },
  insetBevelRing: {
    position: 'absolute',
    borderWidth: 0.85,
  },
  scriptText: {
    fontFamily: Typography.fontPlayfair,
    fontSize: 13.5,
    fontWeight: '600',
    color: Colors.textSecondary,
    letterSpacing: 0.4,
    textAlign: 'center',
    maxWidth: '82%',
    marginBottom: 2,
    zIndex: 10,
  },
  scriptTextEyesClosed: {
    color: Colors.goldLight,
  },
  beadCounterNumber: {
    fontFamily: Typography.fontPlayfair,
    fontSize: 52,
    fontWeight: '600',
    color: Colors.textPrimary,
    lineHeight: 56,
    textAlign: 'center',
    zIndex: 10,
  },
  beadCounterNumberEyesClosed: {
    color: '#FFB782',
  },
  totalChantsLabel: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 10,
    fontWeight: '600',
    color: Colors.textMuted,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    marginTop: 2,
    textAlign: 'center',
    zIndex: 10,
  },
  totalChantsLabelEyesClosed: {
    color: Colors.eyesClosedTextMuted,
  },
  roundBadge: {
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 9999,
    backgroundColor: '#FFFDF8',
    borderWidth: 1,
    borderColor: 'rgba(201, 150, 50, 0.38)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  roundBadgeEyesClosed: {
    backgroundColor: '#251E15',
    borderColor: 'rgba(236, 192, 100, 0.25)',
  },
  roundDotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  roundDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  roundDotFilled: {
    backgroundColor: Colors.primary,
  },
  roundDotEmpty: {
    backgroundColor: 'rgba(185, 142, 52, 0.26)',
  },
});
