import React from 'react';
import {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg';

interface SacredLotusCrownProps {
  /** Center X in parent SVG viewBox (default 180 in 360-wide Mala viewBox) */
  cx?: number;
  /** Y coordinate of the Guru/Meru bead center */
  guruBeadY?: number;
  isDark?: boolean;
}

/**
 * Real multi-layered, 3D-shaded Sacred Padma (Lotus) Blossom
 * crowning the Guru/Meru bead at the apex of the Mala.
 */
export const SacredLotusCrown: React.FC<SacredLotusCrownProps> = ({
  cx = 180,
  guruBeadY = 58,
  isDark = false,
}) => {
  // Position lotus blossom cleanly right above the Guru bead
  const baseY = guruBeadY - 12;

  return (
    <G id="sacredLotusCrown">
      <Defs>
        {/* Warm sunlit aura behind the blossom */}
        <RadialGradient id="lotusAura" cx="50%" cy="55%" r="50%">
          <Stop offset="0%" stopColor={isDark ? '#F5B841' : '#FFE5A3'} stopOpacity={isDark ? 0.25 : 0.72} />
          <Stop offset="55%" stopColor={isDark ? '#D96B19' : '#F8BE70'} stopOpacity={isDark ? 0.1 : 0.26} />
          <Stop offset="100%" stopColor="#FFF8EE" stopOpacity={0} />
        </RadialGradient>

        {/* Outer back petals (deep lotus rose to soft cream-blush tip) */}
        <LinearGradient id="petalBackLeft" x1="15%" y1="10%" x2="85%" y2="95%">
          <Stop offset="0%" stopColor="#FFE6D8" />
          <Stop offset="32%" stopColor="#E98670" />
          <Stop offset="76%" stopColor="#C14B3C" />
          <Stop offset="100%" stopColor="#85271E" />
        </LinearGradient>
        <LinearGradient id="petalBackRight" x1="85%" y1="10%" x2="15%" y2="95%">
          <Stop offset="0%" stopColor="#FFE6D8" />
          <Stop offset="32%" stopColor="#E98670" />
          <Stop offset="76%" stopColor="#C14B3C" />
          <Stop offset="100%" stopColor="#85271E" />
        </LinearGradient>

        {/* Upper framing petals */}
        <LinearGradient id="petalUpper" x1="50%" y1="0%" x2="50%" y2="100%">
          <Stop offset="0%" stopColor="#FFF4EA" />
          <Stop offset="28%" stopColor="#F4A582" />
          <Stop offset="75%" stopColor="#D55C45" />
          <Stop offset="100%" stopColor="#943025" />
        </LinearGradient>

        {/* Mid cupped petals (warm saffron-rose glow) */}
        <LinearGradient id="petalMidLeft" x1="25%" y1="0%" x2="80%" y2="100%">
          <Stop offset="0%" stopColor="#FFF7EE" />
          <Stop offset="26%" stopColor="#F7BA96" />
          <Stop offset="72%" stopColor="#DC694C" />
          <Stop offset="100%" stopColor="#9C3427" />
        </LinearGradient>
        <LinearGradient id="petalMidRight" x1="75%" y1="0%" x2="20%" y2="100%">
          <Stop offset="0%" stopColor="#FFF7EE" />
          <Stop offset="26%" stopColor="#F7BA96" />
          <Stop offset="72%" stopColor="#DC694C" />
          <Stop offset="100%" stopColor="#9C3427" />
        </LinearGradient>

        {/* Center hero petal (sculpted ivory-rose-gold relief) */}
        <LinearGradient id="petalHero" x1="50%" y1="0%" x2="50%" y2="100%">
          <Stop offset="0%" stopColor="#FFFFFF" />
          <Stop offset="22%" stopColor="#FDE2CF" />
          <Stop offset="62%" stopColor="#EA8363" />
          <Stop offset="100%" stopColor="#AE3A2C" />
        </LinearGradient>

        {/* Golden stamen / Karnika center */}
        <RadialGradient id="stamenGlow" cx="50%" cy="60%" r="55%">
          <Stop offset="0%" stopColor="#FFFBE0" />
          <Stop offset="45%" stopColor="#F6BE42" />
          <Stop offset="100%" stopColor="#B86B0A" />
        </RadialGradient>

        {/* Sculpted antique gold calyx cup */}
        <LinearGradient id="goldCalyx" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#FCE79C" />
          <Stop offset="38%" stopColor="#D79E32" />
          <Stop offset="78%" stopColor="#9B6610" />
          <Stop offset="100%" stopColor="#5D3A04" />
        </LinearGradient>

        {/* Majestic Guru / Meru Bead */}
        <RadialGradient id="guruMeruSphere" cx="32%" cy="28%" rx="72%" ry="72%">
          <Stop offset="0%" stopColor="#FFFDF5" />
          <Stop offset="18%" stopColor="#FFE18C" />
          <Stop offset="52%" stopColor="#D1891C" />
          <Stop offset="85%" stopColor="#854905" />
          <Stop offset="100%" stopColor="#4A2402" />
        </RadialGradient>
      </Defs>

      {/* Soft ambient aura behind flower */}
      <Circle cx={cx} cy={baseY - 18} r={38} fill="url(#lotusAura)" />

      {/* Grounding cast shadow beneath flower onto calyx */}
      <Ellipse
        cx={cx}
        cy={baseY - 2}
        rx={18}
        ry={5}
        fill="#3B1208"
        opacity={0.28}
      />

      {/* --- TIER 1: Wide outer reclining petals --- */}
      <Path
        d={`M ${cx - 4} ${baseY - 4}
            C ${cx - 18} ${baseY - 4}, ${cx - 34} ${baseY - 11}, ${cx - 38} ${baseY - 24}
            C ${cx - 26} ${baseY - 24}, ${cx - 13} ${baseY - 17}, ${cx - 4} ${baseY - 6} Z`}
        fill="url(#petalBackLeft)"
        stroke="#7B2219"
        strokeWidth={0.55}
      />
      <Path
        d={`M ${cx + 4} ${baseY - 4}
            C ${cx + 18} ${baseY - 4}, ${cx + 34} ${baseY - 11}, ${cx + 38} ${baseY - 24}
            C ${cx + 26} ${baseY - 24}, ${cx + 13} ${baseY - 17}, ${cx + 4} ${baseY - 6} Z`}
        fill="url(#petalBackRight)"
        stroke="#7B2219"
        strokeWidth={0.55}
      />

      {/* --- TIER 2: Upper-back framing petals behind golden stamen --- */}
      <Path
        d={`M ${cx - 3} ${baseY - 7}
            C ${cx - 12} ${baseY - 18}, ${cx - 17} ${baseY - 31}, ${cx - 11} ${baseY - 41}
            C ${cx - 3} ${baseY - 34}, ${cx} ${baseY - 22}, ${cx - 1} ${baseY - 8} Z`}
        fill="url(#petalUpper)"
        stroke="#8C2B20"
        strokeWidth={0.5}
      />
      <Path
        d={`M ${cx + 3} ${baseY - 7}
            C ${cx + 12} ${baseY - 18}, ${cx + 17} ${baseY - 31}, ${cx + 11} ${baseY - 41}
            C ${cx + 3} ${baseY - 34}, ${cx} ${baseY - 22}, ${cx + 1} ${baseY - 8} Z`}
        fill="url(#petalUpper)"
        stroke="#8C2B20"
        strokeWidth={0.5}
      />

      {/* Golden Stamen Crown (Karnika & Anthers) */}
      <Ellipse
        cx={cx}
        cy={baseY - 22}
        rx={7.5}
        ry={5}
        fill="url(#stamenGlow)"
        opacity={0.95}
      />
      {[-5, -2.5, 0, 2.5, 5].map((dx, i) => {
        const dy = Math.abs(dx) * 0.55;
        return (
          <G key={i}>
            <Path
              d={`M ${cx + dx * 0.45} ${baseY - 17} Q ${cx + dx * 0.85} ${baseY - 24} ${cx + dx} ${baseY - 28 + dy}`}
              stroke="#D88F15"
              strokeWidth={0.85}
              strokeLinecap="round"
            />
            <Circle cx={cx + dx} cy={baseY - 28 + dy} r={1.15} fill="#FFF6BE" />
          </G>
        );
      })}

      {/* --- TIER 3: Mid cupped petals --- */}
      <Path
        d={`M ${cx - 2} ${baseY - 3}
            C ${cx - 16} ${baseY - 7}, ${cx - 25} ${baseY - 20}, ${cx - 23} ${baseY - 34}
            C ${cx - 13} ${baseY - 29}, ${cx - 6} ${baseY - 18}, ${cx - 1} ${baseY - 4} Z`}
        fill="url(#petalMidLeft)"
        stroke="#943225"
        strokeWidth={0.6}
      />
      <Path
        d={`M ${cx + 2} ${baseY - 3}
            C ${cx + 16} ${baseY - 7}, ${cx + 25} ${baseY - 20}, ${cx + 23} ${baseY - 34}
            C ${cx + 13} ${baseY - 29}, ${cx + 6} ${baseY - 18}, ${cx + 1} ${baseY - 4} Z`}
        fill="url(#petalMidRight)"
        stroke="#943225"
        strokeWidth={0.6}
      />
      {/* Subtle botanical petal ribs */}
      <Path
        d={`M ${cx - 4} ${baseY - 6} Q ${cx - 13} ${baseY - 17} ${cx - 19} ${baseY - 29}`}
        stroke="#FFE7D6"
        strokeWidth={0.55}
        strokeOpacity={0.55}
        fill="none"
      />
      <Path
        d={`M ${cx + 4} ${baseY - 6} Q ${cx + 13} ${baseY - 17} ${cx + 19} ${baseY - 29}`}
        stroke="#FFE7D6"
        strokeWidth={0.55}
        strokeOpacity={0.55}
        fill="none"
      />

      {/* --- TIER 4: Foreground Central Hero Petal --- */}
      {/* Cast shadow behind hero petal */}
      <Path
        d={`M ${cx} ${baseY - 2}
            C ${cx - 12} ${baseY - 10}, ${cx - 12} ${baseY - 28}, ${cx} ${baseY - 40}
            C ${cx + 12} ${baseY - 28}, ${cx + 12} ${baseY - 10}, ${cx} ${baseY - 2} Z`}
        fill="#591710"
        opacity={0.22}
      />
      <Path
        d={`M ${cx} ${baseY - 3}
            C ${cx - 11} ${baseY - 11}, ${cx - 11} ${baseY - 28}, ${cx} ${baseY - 42}
            C ${cx + 11} ${baseY - 28}, ${cx + 11} ${baseY - 11}, ${cx} ${baseY - 3} Z`}
        fill="url(#petalHero)"
        stroke="#9C3628"
        strokeWidth={0.65}
      />
      {/* Central petal luminous ridge */}
      <Path
        d={`M ${cx} ${baseY - 7} L ${cx} ${baseY - 36}`}
        stroke="#FFFDF9"
        strokeWidth={0.85}
        strokeOpacity={0.55}
        strokeLinecap="round"
      />

      {/* --- Sculpted Antique Gold Lotus Calyx & Meru Collar --- */}
      <Path
        d={`M ${cx - 13} ${baseY - 4}
            Q ${cx - 7} ${baseY + 2} ${cx} ${baseY + 2}
            Q ${cx + 7} ${baseY + 2} ${cx + 13} ${baseY - 4}
            Q ${cx} ${baseY - 1} ${cx - 13} ${baseY - 4} Z`}
        fill="url(#goldCalyx)"
        stroke="#704708"
        strokeWidth={0.55}
      />
      {/* Brass lotus base ferrule connecting to Guru bead */}
      <Ellipse
        cx={cx}
        cy={guruBeadY - 10.5}
        rx={6.2}
        ry={2.8}
        fill="url(#goldCalyx)"
        stroke="#FFE7A6"
        strokeWidth={0.65}
      />

      {/* --- 109th Guru / Meru Bead --- */}
      <Circle
        cx={cx + 0.6}
        cy={guruBeadY + 1.5}
        r={11}
        fill="#3B1605"
        opacity={0.32}
      />
      <Circle
        cx={cx}
        cy={guruBeadY}
        r={10.5}
        fill="url(#guruMeruSphere)"
        stroke="#FFEEC4"
        strokeWidth={1.1}
      />
      {/* Engraved brass equator ring around Guru bead */}
      <Path
        d={`M ${cx - 9.8} ${guruBeadY + 1} Q ${cx} ${guruBeadY + 4} ${cx + 9.8} ${guruBeadY + 1}`}
        stroke="#753E06"
        strokeWidth={1.1}
        fill="none"
        opacity={0.55}
      />
      {/* Specular highlight */}
      <Ellipse
        cx={cx - 3.3}
        cy={guruBeadY - 3.4}
        rx={3.5}
        ry={2.1}
        fill="#FFFFFF"
        opacity={0.82}
      />
      {/* Bottom filigree bead cap */}
      <Ellipse
        cx={cx}
        cy={guruBeadY + 10.2}
        rx={4.8}
        ry={2.1}
        fill="url(#goldCalyx)"
        stroke="#6B4206"
        strokeWidth={0.5}
      />
    </G>
  );
};
