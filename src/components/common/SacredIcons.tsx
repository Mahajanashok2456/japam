import React from 'react';
import Svg, {
  Circle,
  Defs,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg';

interface IconProps {
  size?: number;
  color?: string;
  focused?: boolean;
}

/**
 * Sculpted Sacred Lotus Icon for the Chant Tab & Headers
 */
export const SacredLotusIcon: React.FC<IconProps> = ({
  size = 22,
  color = '#DC6B19',
  focused = false,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Defs>
      <LinearGradient id="lotusIconGrad" x1="12" y1="3" x2="12" y2="21" gradientUnits="userSpaceOnUse">
        <Stop offset="0%" stopColor="#F0B354" />
        <Stop offset="100%" stopColor={color} />
      </LinearGradient>
    </Defs>
    {/* Center petal */}
    <Path
      d="M12 3.2C9.6 6.8 9.2 11.4 12 15.8C14.8 11.4 14.4 6.8 12 3.2Z"
      fill={focused ? 'url(#lotusIconGrad)' : 'none'}
      stroke={focused ? color : color}
      strokeWidth={focused ? 1.4 : 1.75}
      strokeLinejoin="round"
    />
    {/* Left inner petal */}
    <Path
      d="M11.1 15.6C7.6 13.8 5.8 9.8 6.8 6.4C9.2 8.2 10.6 11.6 11.1 15.6Z"
      fill={focused ? color : 'none'}
      fillOpacity={focused ? 0.25 : 0}
      stroke={color}
      strokeWidth={1.65}
      strokeLinejoin="round"
    />
    {/* Right inner petal */}
    <Path
      d="M12.9 15.6C16.4 13.8 18.2 9.8 17.2 6.4C14.8 8.2 13.4 11.6 12.9 15.6Z"
      fill={focused ? color : 'none'}
      fillOpacity={focused ? 0.25 : 0}
      stroke={color}
      strokeWidth={1.65}
      strokeLinejoin="round"
    />
    {/* Left outer petal */}
    <Path
      d="M10.4 16.4C6.4 16.4 3.4 14 3.2 10.6C6.1 11 8.6 13.1 10.4 16.4Z"
      fill={focused ? color : 'none'}
      fillOpacity={focused ? 0.16 : 0}
      stroke={color}
      strokeWidth={1.55}
      strokeLinejoin="round"
    />
    {/* Right outer petal */}
    <Path
      d="M13.6 16.4C17.6 16.4 20.6 14 20.8 10.6C17.9 11 15.4 13.1 13.6 16.4Z"
      fill={focused ? color : 'none'}
      fillOpacity={focused ? 0.16 : 0}
      stroke={color}
      strokeWidth={1.55}
      strokeLinejoin="round"
    />
    {/* Base calyx */}
    <Path
      d="M6.5 19.2C8.6 18.2 15.4 18.2 17.5 19.2"
      stroke={color}
      strokeWidth={1.65}
      strokeLinecap="round"
    />
  </Svg>
);

/**
 * Physical Rudraksha Bead Ring Icon
 */
export const MalaBeadsIcon: React.FC<IconProps> = ({
  size = 20,
  color = '#DC6B19',
}) => {
  const dots = 10;
  const cx = 12;
  const cy = 13;
  const r = 7.4;

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={cx} cy={cy} r={r} stroke={color} strokeWidth={1.1} strokeOpacity={0.45} />
      {Array.from({ length: dots }).map((_, idx) => {
        const angle = -Math.PI / 2 + (idx * Math.PI * 2) / dots;
        if (idx === 0) return null;
        const x = cx + r * Math.cos(angle);
        const y = cy + r * Math.sin(angle);
        return <Circle key={idx} cx={x} cy={y} r={1.65} fill={color} />;
      })}
      {/* Guru Meru bead at top */}
      <Circle cx={12} cy={5.2} r={2.3} fill={color} />
      <Path d="M12 1.8V3.2" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
    </Svg>
  );
};

/**
 * Full-Color Miniature Temple Brass Bell Emblem
 */
export const BrassBellEmblem: React.FC<{ size?: number }> = ({ size = 20 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Defs>
      <LinearGradient id="bellMetal" x1="6" y1="4" x2="18" y2="19" gradientUnits="userSpaceOnUse">
        <Stop offset="0%" stopColor="#FCE49C" />
        <Stop offset="45%" stopColor="#D99B2B" />
        <Stop offset="100%" stopColor="#8F5C0D" />
      </LinearGradient>
      <RadialGradient id="bellClapper" cx="50%" cy="50%" r="50%">
        <Stop offset="0%" stopColor="#FFE9A3" />
        <Stop offset="100%" stopColor="#8C5308" />
      </RadialGradient>
    </Defs>
    {/* Top handle ring */}
    <Circle cx="12" cy="4" r="1.8" stroke="#A66D12" strokeWidth="1.5" />
    {/* Bell body */}
    <Path
      d="M12 5.6C8.6 5.6 6.8 8.3 6.5 12.2L5.1 16.5C4.8 17.3 5.4 18 6.2 18H17.8C18.6 18 19.2 17.3 18.9 16.5L17.5 12.2C17.2 8.3 15.4 5.6 12 5.6Z"
      fill="url(#bellMetal)"
      stroke="#855008"
      strokeWidth="0.9"
    />
    {/* Specular sheen */}
    <Path
      d="M9.3 8.2C8.7 9.6 8.4 11.4 8.2 13.4"
      stroke="#FFF7DA"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeOpacity={0.75}
    />
    {/* Clapper */}
    <Circle cx="12" cy="19.6" r="1.7" fill="url(#bellClapper)" />
  </Svg>
);

/**
 * Warm Saffron Diya Flame Emblem
 */
export const SacredFlameEmblem: React.FC<{ size?: number }> = ({ size = 20 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Defs>
      <LinearGradient id="diyaFlame" x1="12" y1="2" x2="12" y2="20" gradientUnits="userSpaceOnUse">
        <Stop offset="0%" stopColor="#FFF3BA" />
        <Stop offset="45%" stopColor="#F29E38" />
        <Stop offset="100%" stopColor="#C84B0F" />
      </LinearGradient>
    </Defs>
    <G>
      <Path
        d="M12 2.5C9.5 6.4 6.5 9.8 6.5 13.8C6.5 17 8.9 19.5 12 19.5C15.1 19.5 17.5 17 17.5 13.8C17.5 9.8 14.5 6.4 12 2.5Z"
        fill="url(#diyaFlame)"
      />
      <Path
        d="M12 8.8C10.8 11 9.6 12.5 9.6 14.4C9.6 16 10.7 17.2 12 17.2C13.3 17.2 14.4 16 14.4 14.4C14.4 12.5 13.2 11 12 8.8Z"
        fill="#FFFBE6"
        fillOpacity={0.92}
      />
      <Path
        d="M7 20.5C9 21.8 15 21.8 17 20.5"
        stroke="#B87A1D"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </G>
  </Svg>
);
