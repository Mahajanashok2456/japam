import React from 'react';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg';

interface JapamSplashArtworkProps {
  size?: number;
  isDark?: boolean;
}

/**
 * Serene illustration of a devotee meditating in Padmasana
 * counting Rudraksha japa mala beads.
 */
export const JapamSplashArtwork: React.FC<JapamSplashArtworkProps> = ({
  size = 220,
  isDark = false,
}) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 400 400" fill="none">
      <Defs>
        <RadialGradient id="japamSplashAura" cx="50%" cy="46%" r="48%">
          <Stop offset="0%" stopColor={isDark ? '#D97B29' : '#FFE4B5'} stopOpacity={isDark ? 0.35 : 0.95} />
          <Stop offset="55%" stopColor={isDark ? '#8F430E' : '#FDE0C2'} stopOpacity={isDark ? 0.16 : 0.55} />
          <Stop offset="100%" stopColor="#FDE0C2" stopOpacity={0} />
        </RadialGradient>
        <LinearGradient id="japamSaffronRobe" x1="120" y1="150" x2="270" y2="330" gradientUnits="userSpaceOnUse">
          <Stop offset="0%" stopColor="#EE8733" />
          <Stop offset="55%" stopColor="#DC6B19" />
          <Stop offset="100%" stopColor="#B04B09" />
        </LinearGradient>
        <LinearGradient id="japamCreamKurta" x1="140" y1="165" x2="260" y2="310" gradientUnits="userSpaceOnUse">
          <Stop offset="0%" stopColor="#FFFDF8" />
          <Stop offset="100%" stopColor="#EFE2CC" />
        </LinearGradient>
        <LinearGradient id="japamSkinTone" x1="160" y1="80" x2="240" y2="230" gradientUnits="userSpaceOnUse">
          <Stop offset="0%" stopColor="#F0C29C" />
          <Stop offset="100%" stopColor="#D99B72" />
        </LinearGradient>
        <LinearGradient id="japamLotusSeat" x1="100" y1="320" x2="300" y2="365" gradientUnits="userSpaceOnUse">
          <Stop offset="0%" stopColor="#F8D9A0" />
          <Stop offset="100%" stopColor="#D89A38" />
        </LinearGradient>
        <LinearGradient id="japamBeadGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#9B4720" />
          <Stop offset="100%" stopColor="#531F0B" />
        </LinearGradient>
      </Defs>

      {/* Warm Halo Aura */}
      <Circle cx="200" cy="185" r="165" fill="url(#japamSplashAura)" />
      <Circle
        cx="200"
        cy="175"
        r="126"
        stroke="#C99632"
        strokeOpacity={isDark ? 0.28 : 0.35}
        strokeWidth="1.8"
        strokeDasharray="4 6"
      />
      <Circle
        cx="200"
        cy="175"
        r="102"
        stroke="#DC6B19"
        strokeOpacity={0.2}
        strokeWidth="1.2"
      />

      {/* Meditation Cushion Base */}
      <Path
        d="M92 334 C125 324 275 324 308 334 C292 348 250 356 200 356 C150 356 108 348 92 334 Z"
        fill="url(#japamLotusSeat)"
        stroke="#B57B1C"
        strokeWidth="1.6"
      />
      <Path
        d="M126 335 C152 343 248 343 274 335"
        stroke="#FFF4D6"
        strokeOpacity={0.7}
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Crossed Legs (Padmasana) */}
      <Path
        d="M148 270 C110 278 86 298 92 318 C98 336 142 338 196 330 L216 300 Z"
        fill="url(#japamCreamKurta)"
        stroke="#B58E6D"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <Path
        d="M252 270 C290 278 314 298 308 318 C302 336 254 338 196 328 L184 298 Z"
        fill="url(#japamSaffronRobe)"
        stroke="#8F3B07"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <Path
        d="M114 326 C150 334 250 334 286 326"
        stroke="#ECC064"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Torso / Kurta */}
      <Path
        d="M150 172 C136 184 128 228 134 284 L266 284 C272 228 264 184 250 172 C232 162 168 162 150 172 Z"
        fill="url(#japamCreamKurta)"
        stroke="#B58E6D"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />

      {/* Saffron Angavastram Shawl */}
      <Path
        d="M150 171 C164 164 186 164 198 168 C218 198 242 232 266 266 L262 288 C222 278 178 248 140 202 C142 188 145 177 150 171 Z"
        fill="url(#japamSaffronRobe)"
        stroke="#8F3B07"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <Path
        d="M144 196 C178 240 220 269 262 280"
        stroke="#FCE7BA"
        strokeWidth="2"
        strokeLinecap="round"
        opacity={0.85}
      />

      {/* Neck */}
      <Path
        d="M186 144 L186 170 C193 175 207 175 214 170 L214 144 Z"
        fill="url(#japamSkinTone)"
      />

      {/* Hair & Top-Knot */}
      <Circle cx="200" cy="70" r="17" fill="#3E150D" />
      <Path
        d="M188 73 C196 68 204 68 212 73"
        stroke="#C99632"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <Path
        d="M164 116 C164 90 179 76 200 76 C221 76 236 90 236 116 C236 122 233 128 230 132 C226 105 215 96 200 96 C185 96 174 105 170 132 C167 128 164 122 164 116 Z"
        fill="#3E150D"
      />

      {/* Ears */}
      <Ellipse cx="166" cy="121" rx="5.5" ry="9.5" fill="#DF9F76" stroke="#B67650" strokeWidth="1.3" />
      <Ellipse cx="234" cy="121" rx="5.5" ry="9.5" fill="#DF9F76" stroke="#B67650" strokeWidth="1.3" />

      {/* Face */}
      <Path
        d="M168 116 C168 95 182 86 200 86 C218 86 232 95 232 116 C232 139 218 156 200 156 C182 156 168 139 168 116 Z"
        fill="url(#japamSkinTone)"
        stroke="#B67650"
        strokeWidth="1.6"
      />

      {/* Tilak */}
      <Path d="M200 98 L200 109" stroke="#DC6B19" strokeWidth="2.6" strokeLinecap="round" />
      <Circle cx="200" cy="109" r="2.2" fill="#B92B27" />

      {/* Peaceful Closed Eyes & Smile */}
      <Path d="M179 113 C184 110 190 110 194 113" stroke="#3E150D" strokeWidth="1.8" strokeLinecap="round" />
      <Path d="M206 113 C210 110 216 110 221 113" stroke="#3E150D" strokeWidth="1.8" strokeLinecap="round" />
      <Path d="M180 120 C184 124 190 124 193 120" stroke="#3E150D" strokeWidth="2" strokeLinecap="round" />
      <Path d="M207 120 C210 124 216 124 220 120" stroke="#3E150D" strokeWidth="2" strokeLinecap="round" />
      <Path
        d="M200 120 L198 130 L202 131"
        stroke="#B67650"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path d="M193 140 C197 143 203 143 207 140" stroke="#8C4930" strokeWidth="1.8" strokeLinecap="round" />

      {/* Left Arm resting on Left Knee (Chin Mudra) */}
      <Path
        d="M148 182 C126 212 116 254 116 290 L134 294 C136 260 144 224 158 198 Z"
        fill="url(#japamSaffronRobe)"
        stroke="#8F3B07"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <Circle cx="123" cy="296" r="10.5" fill="url(#japamSkinTone)" stroke="#B67650" strokeWidth="1.5" />
      <Circle cx="126" cy="293" r="3.5" stroke="#8C4930" strokeWidth="1.3" fill="none" />

      {/* Right Arm raised to chest for Japa Mala */}
      <Path
        d="M252 182 C272 214 274 252 260 274 C248 286 228 274 214 250 L226 236 C236 248 244 252 248 244 C252 232 246 208 238 192 Z"
        fill="url(#japamCreamKurta)"
        stroke="#B58E6D"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />

      {/* Rudraksha Japa Mala Loop */}
      <Path
        d="M214 220 C233 220 247 248 245 276 C243 300 229 311 218 311 C207 311 194 298 196 271 C198 245 203 224 214 220 Z"
        stroke="#531F0B"
        strokeWidth="2"
        fill="none"
        opacity={0.55}
      />

      {/* Individual Rudraksha Beads */}
      <Circle cx="215" cy="220" r="5" fill="url(#japamBeadGrad)" stroke="#3E150D" strokeWidth="0.9" />
      <Circle cx="226" cy="226" r="5" fill="url(#japamBeadGrad)" stroke="#3E150D" strokeWidth="0.9" />
      <Circle cx="235" cy="236" r="5" fill="url(#japamBeadGrad)" stroke="#3E150D" strokeWidth="0.9" />
      <Circle cx="241" cy="249" r="5" fill="url(#japamBeadGrad)" stroke="#3E150D" strokeWidth="0.9" />
      <Circle cx="245" cy="262" r="5" fill="url(#japamBeadGrad)" stroke="#3E150D" strokeWidth="0.9" />
      <Circle cx="245" cy="276" r="5" fill="url(#japamBeadGrad)" stroke="#3E150D" strokeWidth="0.9" />
      <Circle cx="241" cy="289" r="5" fill="url(#japamBeadGrad)" stroke="#3E150D" strokeWidth="0.9" />
      <Circle cx="234" cy="300" r="5" fill="url(#japamBeadGrad)" stroke="#3E150D" strokeWidth="0.9" />
      <Circle cx="225" cy="308" r="5" fill="url(#japamBeadGrad)" stroke="#3E150D" strokeWidth="0.9" />
      <Circle cx="211" cy="308" r="5" fill="url(#japamBeadGrad)" stroke="#3E150D" strokeWidth="0.9" />
      <Circle cx="202" cy="299" r="5" fill="url(#japamBeadGrad)" stroke="#3E150D" strokeWidth="0.9" />
      <Circle cx="197" cy="287" r="5" fill="url(#japamBeadGrad)" stroke="#3E150D" strokeWidth="0.9" />
      <Circle cx="196" cy="273" r="5" fill="url(#japamBeadGrad)" stroke="#3E150D" strokeWidth="0.9" />
      <Circle cx="197" cy="259" r="5" fill="url(#japamBeadGrad)" stroke="#3E150D" strokeWidth="0.9" />
      <Circle cx="201" cy="246" r="5" fill="url(#japamBeadGrad)" stroke="#3E150D" strokeWidth="0.9" />
      <Circle cx="207" cy="234" r="5" fill="url(#japamBeadGrad)" stroke="#3E150D" strokeWidth="0.9" />

      {/* Guru / Meru Bead & Saffron Tassel */}
      <Circle cx="218" cy="313" r="6" fill="#ECC064" stroke="#8F5C0D" strokeWidth="1.3" />
      <Path
        d="M218 319 L213 331 M218 319 L218 333 M218 319 L223 331"
        stroke="#DC6B19"
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Right Hand holding & rolling top active bead */}
      <Ellipse cx="216" cy="233" rx="13" ry="11" fill="url(#japamSkinTone)" stroke="#B67650" strokeWidth="1.6" />
      <Path
        d="M206 231 C209 223 218 221 224 226"
        stroke="#8C4930"
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
      />
      <Circle cx="216" cy="220" r="5.6" fill="#DC6B19" stroke="#3E150D" strokeWidth="1.1" />
      <Circle cx="214.5" cy="218.5" r="1.5" fill="#FFE6B3" />
    </Svg>
  );
};
