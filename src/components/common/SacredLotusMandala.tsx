import React, { useMemo } from 'react';
import Svg, {
  G,
  Path,
  Circle,
  Defs,
  LinearGradient,
  RadialGradient,
  Stop,
} from 'react-native-svg';

interface SacredLotusMandalaProps {
  size: number;
  isDark?: boolean;
}

/**
 * Generates an SVG path for a classical pointed lotus petal
 * from (cx, cy) pointing at angle theta, with baseRadius and tipRadius.
 */
function createPetalPath(
  cx: number,
  cy: number,
  angle: number,
  baseRadius: number,
  tipRadius: number,
  halfSpread: number
): string {
  // Left base point
  const aLeft = angle - halfSpread;
  const xLeft = cx + baseRadius * Math.cos(aLeft);
  const yLeft = cy + baseRadius * Math.sin(aLeft);

  // Tip point
  const xTip = cx + tipRadius * Math.cos(angle);
  const yTip = cy + tipRadius * Math.sin(angle);

  // Right base point
  const aRight = angle + halfSpread;
  const xRight = cx + baseRadius * Math.cos(aRight);
  const yRight = cy + baseRadius * Math.sin(aRight);

  // Control points for graceful pointed lotus curve
  const midRadius = (baseRadius + tipRadius) * 0.52;
  const bulgeSpread = halfSpread * 1.55;

  const cpLeftX = cx + midRadius * Math.cos(angle - bulgeSpread);
  const cpLeftY = cy + midRadius * Math.sin(angle - bulgeSpread);

  const cpRightX = cx + midRadius * Math.cos(angle + bulgeSpread);
  const cpRightY = cy + midRadius * Math.sin(angle + bulgeSpread);

  return `M ${xLeft} ${yLeft} Q ${cpLeftX} ${cpLeftY} ${xTip} ${yTip} Q ${cpRightX} ${cpRightY} ${xRight} ${yRight}`;
}

export const SacredLotusMandala: React.FC<SacredLotusMandalaProps> = ({
  size,
  isDark = false,
}) => {
  const vb = 400;
  const center = 200;

  // 16 Outer Lotus Petals
  const outerPetals = useMemo(() => {
    const count = 16;
    const paths: string[] = [];
    const step = (Math.PI * 2) / count;
    const halfSpread = 0.17; // ~9.7 degrees half-spread
    const baseRadius = 126;
    const tipRadius = 192;

    for (let i = 0; i < count; i++) {
      const angle = i * step;
      paths.push(createPetalPath(center, center, angle, baseRadius, tipRadius, halfSpread));
    }
    return paths;
  }, []);

  // 16 Inner Lotus Petals (interleaved)
  const innerPetals = useMemo(() => {
    const count = 16;
    const paths: string[] = [];
    const step = (Math.PI * 2) / count;
    const offset = step / 2; // interleaved by 11.25 degrees
    const halfSpread = 0.15;
    const baseRadius = 118;
    const tipRadius = 164;

    for (let i = 0; i < count; i++) {
      const angle = i * step + offset;
      paths.push(createPetalPath(center, center, angle, baseRadius, tipRadius, halfSpread));
    }
    return paths;
  }, []);

  // 16 Petal Spine Vein Lines
  const petalVeins = useMemo(() => {
    const count = 16;
    const veins: { x1: number; y1: number; x2: number; y2: number }[] = [];
    const step = (Math.PI * 2) / count;
    for (let i = 0; i < count; i++) {
      const angle = i * step;
      veins.push({
        x1: center + 130 * Math.cos(angle),
        y1: center + 130 * Math.sin(angle),
        x2: center + 185 * Math.cos(angle),
        y2: center + 185 * Math.sin(angle),
      });
    }
    return veins;
  }, []);

  // Diamond accents between outer petals
  const diamondAccents = useMemo(() => {
    const count = 16;
    const step = (Math.PI * 2) / count;
    const offset = step / 2;
    const r = 188;
    const accents: { cx: number; cy: number }[] = [];
    for (let i = 0; i < count; i++) {
      const angle = i * step + offset;
      accents.push({
        cx: center + r * Math.cos(angle),
        cy: center + r * Math.sin(angle),
      });
    }
    return accents;
  }, []);

  const strokePrimary = isDark ? 'rgba(240, 191, 96, 0.45)' : 'rgba(212, 166, 74, 0.52)';
  const strokeSecondary = isDark ? 'rgba(240, 191, 96, 0.28)' : 'rgba(212, 166, 74, 0.35)';
  const strokeFaint = isDark ? 'rgba(240, 191, 96, 0.16)' : 'rgba(212, 166, 74, 0.22)';
  const fillPetalOuter = isDark ? 'rgba(240, 191, 96, 0.025)' : 'rgba(255, 246, 225, 0.45)';
  const fillPetalInner = isDark ? 'rgba(240, 191, 96, 0.035)' : 'rgba(255, 240, 210, 0.55)';

  return (
    <Svg
      width={size}
      height={size}
      viewBox={`0 0 ${vb} ${vb}`}
      pointerEvents="none"
      style={{ position: 'absolute' }}
    >
      <Defs>
        <RadialGradient id="lotusCenterGlow" cx="50%" cy="50%" rx="50%" ry="50%">
          <Stop
            offset="0%"
            stopColor={isDark ? '#F0BF60' : '#FFE8B3'}
            stopOpacity={isDark ? 0.12 : 0.65}
          />
          <Stop
            offset="60%"
            stopColor={isDark ? '#E8751A' : '#FCE2B8'}
            stopOpacity={isDark ? 0.06 : 0.3}
          />
          <Stop offset="100%" stopColor="#FFF8F0" stopOpacity={0} />
        </RadialGradient>

        <LinearGradient id="goldLineGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#D4A64A" stopOpacity={0.7} />
          <Stop offset="50%" stopColor="#B98E34" stopOpacity={0.85} />
          <Stop offset="100%" stopColor="#E2BD68" stopOpacity={0.7} />
        </LinearGradient>
      </Defs>

      {/* Central Warm Dawn Aura Glow */}
      <Circle cx={center} cy={center} r={190} fill="url(#lotusCenterGlow)" />

      {/* Outer Concentric Sacred Guide Rings */}
      <Circle
        cx={center}
        cy={center}
        r={192}
        stroke={strokeFaint}
        strokeWidth={0.8}
        strokeDasharray="3 3"
        fill="none"
      />
      <Circle
        cx={center}
        cy={center}
        r={176}
        stroke={strokeSecondary}
        strokeWidth={0.9}
        strokeDasharray="2 3"
        fill="none"
      />
      <Circle
        cx={center}
        cy={center}
        r={148}
        stroke={strokeSecondary}
        strokeWidth={1}
        fill="none"
      />
      <Circle
        cx={center}
        cy={center}
        r={124}
        stroke={strokeFaint}
        strokeWidth={0.75}
        strokeDasharray="2 2"
        fill="none"
      />

      {/* Outer Lotus Petals Tier */}
      <G id="outerLotusPetals">
        {outerPetals.map((d, idx) => (
          <Path
            key={`outer-${idx}`}
            d={d}
            stroke={strokePrimary}
            strokeWidth={1.1}
            fill={fillPetalOuter}
            strokeLinejoin="round"
          />
        ))}
      </G>

      {/* Petal Spine Lines */}
      <G id="petalVeins">
        {petalVeins.map((v, idx) => (
          <Path
            key={`vein-${idx}`}
            d={`M ${v.x1} ${v.y1} L ${v.x2} ${v.y2}`}
            stroke={strokeSecondary}
            strokeWidth={0.75}
            strokeDasharray="1.5 2"
          />
        ))}
      </G>

      {/* Inner Lotus Petals Tier (Interleaved) */}
      <G id="innerLotusPetals">
        {innerPetals.map((d, idx) => (
          <Path
            key={`inner-${idx}`}
            d={d}
            stroke={strokePrimary}
            strokeWidth={1}
            fill={fillPetalInner}
            strokeLinejoin="round"
          />
        ))}
      </G>

      {/* Small Cardinal / Intermediate Diamond Accents */}
      <G id="lotusDiamonds">
        {diamondAccents.map((pt, idx) => {
          const s = 2.2;
          return (
            <Path
              key={`dia-${idx}`}
              d={`M ${pt.cx} ${pt.cy - s} L ${pt.cx + s} ${pt.cy} L ${pt.cx} ${pt.cy + s} L ${pt.cx - s} ${pt.cy} Z`}
              fill={strokePrimary}
            />
          );
        })}
      </G>
    </Svg>
  );
};
