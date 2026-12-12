import React from 'react';
import { AnimalType, FarmerProfile, FarmWorkerId, ProductId } from '../game/types';

export const MeadowbrookLogo: React.FC<{ className?: string }> = ({ className = 'w-full max-w-[440px]' }) => (
  <svg
    viewBox="0 0 460 132"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-label="Ev's Meadowfarm"
  >
    {/* Soft warm parchment ribbon shadow */}
    <path
      d="M44 102 C140 116, 320 116, 416 102"
      stroke="#2D5A27"
      strokeOpacity="0.22"
      strokeWidth="6"
      strokeLinecap="round"
    />
    {/* Wheat sprigs left and right */}
    <g stroke="#B45309" strokeWidth="2.5" strokeLinecap="round" fill="#F59E0B">
      <path d="M44 76 Q26 58 18 34" fill="none" />
      <ellipse cx="30" cy="54" rx="5" ry="2.6" transform="rotate(-35 30 54)" />
      <ellipse cx="24" cy="43" rx="5" ry="2.6" transform="rotate(-40 24 43)" />
      <ellipse cx="37" cy="63" rx="5" ry="2.6" transform="rotate(-25 37 63)" />

      <path d="M416 76 Q434 58 442 34" fill="none" />
      <ellipse cx="430" cy="54" rx="5" ry="2.6" transform="rotate(35 430 54)" />
      <ellipse cx="436" cy="43" rx="5" ry="2.6" transform="rotate(40 436 43)" />
      <ellipse cx="423" cy="63" rx="5" ry="2.6" transform="rotate(25 423 63)" />
    </g>

    {/* Mini red barn emblem at top center */}
    <g transform="translate(206, 4)">
      <path d="M24 2 L38 12 L44 24 L4 24 L10 12 Z" fill="#633D29" stroke="#FBF7EE" strokeWidth="2" strokeLinejoin="round" />
      <rect x="8" y="23" width="32" height="17" rx="1.5" fill="#B83B2E" stroke="#FBF7EE" strokeWidth="1.5" />
      <rect x="18" y="29" width="12" height="11" fill="#8C281E" stroke="#FBF7EE" strokeWidth="1.3" />
      <line x1="18" y1="29" x2="30" y2="40" stroke="#FBF7EE" strokeWidth="1.2" />
      <line x1="30" y1="29" x2="18" y2="40" stroke="#FBF7EE" strokeWidth="1.2" />
    </g>

    {/* Bespoke storybook display wordmark */}
    <text
      x="230"
      y="83"
      textAnchor="middle"
      fontFamily="Fraunces, Georgia, serif"
      fontSize="41"
      fontWeight="700"
      fill="#263A1F"
      stroke="#FBF7EE"
      strokeWidth="6"
      paintOrder="stroke"
      letterSpacing="-0.8"
    >
      Ev&apos;s Meadowfarm
    </text>
    <text
      x="230"
      y="113"
      textAnchor="middle"
      fontFamily="Plus Jakarta Sans, sans-serif"
      fontSize="16"
      fontWeight="700"
      fill="#9A3412"
      stroke="#FBF7EE"
      strokeWidth="4"
      paintOrder="stroke"
      letterSpacing="4.5"
    >
      REAL FARMING ADVENTURE
    </text>
  </svg>
);

export const ProductIcon: React.FC<{ id: ProductId; className?: string }> = ({ id, className = 'w-6 h-6' }) => {
  switch (id) {
    case 'peas':
      return (
        <svg viewBox="0 0 32 32" className={className}>
          <path d="M5 20 C8 10, 20 8, 27 11 C25 22, 14 26, 5 20 Z" fill="#4D9B45" stroke="#2D5A27" strokeWidth="1.8" />
          <circle cx="12" cy="17" r="3" fill="#98D96C" />
          <circle cx="18" cy="15.5" r="3" fill="#98D96C" />
          <circle cx="23" cy="13.5" r="2.4" fill="#98D96C" />
        </svg>
      );
    case 'lettuce':
      return (
        <svg viewBox="0 0 32 32" className={className}>
          <circle cx="16" cy="17" r="10" fill="#6BBF4E" stroke="#2D5A27" strokeWidth="1.8" />
          <path d="M10 15 Q16 9 22 15 Q18 22 10 15 Z" fill="#B5E67C" />
          <path d="M12 21 Q16 16 21 21" stroke="#3B7A2C" strokeWidth="1.5" fill="none" />
        </svg>
      );
    case 'strawberries':
      return (
        <svg viewBox="0 0 32 32" className={className}>
          <path d="M16 28 C10 24, 7 17, 9 12 C11 8, 21 8, 23 12 C25 17, 22 24, 16 28 Z" fill="#DC2626" stroke="#881313" strokeWidth="1.6" />
          <path d="M11 10 L16 6 L21 10 L16 12 Z" fill="#4D9B45" />
          <circle cx="13" cy="16" r="1" fill="#FEF08A" />
          <circle cx="19" cy="16" r="1" fill="#FEF08A" />
          <circle cx="16" cy="21" r="1" fill="#FEF08A" />
        </svg>
      );
    case 'corn':
      return (
        <svg viewBox="0 0 32 32" className={className}>
          <ellipse cx="16" cy="15" rx="5.5" ry="10" fill="#FACC15" stroke="#A16207" strokeWidth="1.6" />
          <path d="M9 17 Q12 26 16 28 Q10 25 8 19 Z" fill="#4D9B45" />
          <path d="M23 17 Q20 26 16 28 Q22 25 24 19 Z" fill="#4D9B45" />
          <path d="M13 10 V20 M16 8 V22 M19 10 V20" stroke="#CA8A04" strokeWidth="1.2" />
        </svg>
      );
    case 'tomatoes':
      return (
        <svg viewBox="0 0 32 32" className={className}>
          <circle cx="16" cy="18" r="9.5" fill="#DC2626" stroke="#881313" strokeWidth="1.6" />
          <path d="M12 10 L16 6 L20 10 L16 12 Z" fill="#3F7F34" />
          <ellipse cx="12.5" cy="15" rx="2" ry="1.2" fill="#FCA5A5" transform="rotate(-25 12.5 15)" />
        </svg>
      );
    case 'hay':
      return (
        <svg viewBox="0 0 32 32" className={className}>
          <rect x="5" y="10" width="22" height="14" rx="3" fill="#D4A647" stroke="#855E1E" strokeWidth="1.6" />
          <line x1="12" y1="10" x2="12" y2="24" stroke="#855E1E" strokeWidth="1.8" />
          <line x1="20" y1="10" x2="20" y2="24" stroke="#855E1E" strokeWidth="1.8" />
          <path d="M7 14 H10 M14 19 H18 M22 15 H25" stroke="#FDE68A" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case 'pumpkins':
      return (
        <svg viewBox="0 0 32 32" className={className}>
          <ellipse cx="16" cy="19" rx="10.5" ry="8.5" fill="#EA580C" stroke="#9A3412" strokeWidth="1.6" />
          <ellipse cx="16" cy="19" rx="5.5" ry="8.3" fill="#F97316" stroke="#9A3412" strokeWidth="1.2" />
          <path d="M15 11 Q16 6 20 6" stroke="#4D7C0F" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'carrots':
      return (
        <svg viewBox="0 0 32 32" className={className}>
          <path d="M21 11 L10 27 L9 25 L16 9 Z" fill="#F97316" stroke="#9A3412" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M18 10 Q18 5 23 5 M19 11 Q24 8 26 12" stroke="#4D9B45" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'wheat':
      return (
        <svg viewBox="0 0 32 32" className={className}>
          <path d="M16 27 V7" stroke="#A16207" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="12.5" cy="18" rx="3" ry="1.8" transform="rotate(-35 12.5 18)" fill="#EAB308" />
          <ellipse cx="19.5" cy="18" rx="3" ry="1.8" transform="rotate(35 19.5 18)" fill="#EAB308" />
          <ellipse cx="12.5" cy="13" rx="3" ry="1.8" transform="rotate(-35 12.5 13)" fill="#FACC15" />
          <ellipse cx="19.5" cy="13" rx="3" ry="1.8" transform="rotate(35 19.5 13)" fill="#FACC15" />
          <ellipse cx="16" cy="8" rx="2.2" ry="3.2" fill="#FDE047" />
        </svg>
      );
    case 'kale':
      return (
        <svg viewBox="0 0 32 32" className={className}>
          <path d="M16 27 V14" stroke="#A7F3D0" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M16 22 C8 20, 6 12, 12 8 C15 6, 17 6, 20 8 C26 12, 24 20, 16 22 Z" fill="#2F6F4E" stroke="#1B4332" strokeWidth="1.6" />
          <path d="M16 21 L12 13 M16 18 L20 12" stroke="#6EE7B7" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case 'eggs':
      return (
        <svg viewBox="0 0 32 32" className={className}>
          <ellipse cx="12.5" cy="17" rx="5.5" ry="7.2" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.6" />
          <ellipse cx="20.5" cy="18" rx="5.5" ry="7.2" fill="#FDE68A" stroke="#B45309" strokeWidth="1.6" />
        </svg>
      );
    case 'duckEggs':
      return (
        <svg viewBox="0 0 32 32" className={className}>
          <ellipse cx="12" cy="17" rx="5.8" ry="7.8" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.6" />
          <ellipse cx="20.5" cy="18" rx="5.8" ry="7.8" fill="#F0F9FF" stroke="#0369A1" strokeWidth="1.6" />
          <ellipse cx="10.2" cy="13.5" rx="1.6" ry="2.6" fill="#FFFFFF" opacity="0.8" />
          <ellipse cx="18.6" cy="14.5" rx="1.6" ry="2.6" fill="#FFFFFF" opacity="0.8" />
        </svg>
      );
    case 'milk':
      return (
        <svg viewBox="0 0 32 32" className={className}>
          <path d="M12 6 H20 L22 13 V25 A2 2 0 0 1 20 27 H12 A2 2 0 0 1 10 25 V13 Z" fill="#F8FAFC" stroke="#3B82F6" strokeWidth="1.8" />
          <rect x="11" y="5" width="10" height="3" rx="1" fill="#3B82F6" />
          <rect x="12" y="16" width="8" height="5" rx="1" fill="#DBEAFE" />
        </svg>
      );
    case 'goatMilk':
      return (
        <svg viewBox="0 0 32 32" className={className}>
          <path d="M12 6 H20 L21.5 13 V25 A2 2 0 0 1 19.5 27 H12.5 A2 2 0 0 1 10.5 25 V13 Z" fill="#FAFDF9" stroke="#10B981" strokeWidth="1.8" />
          <rect x="11" y="5" width="10" height="3" rx="1" fill="#059669" />
          <path d="M12.5 18 Q16 14.5 19.5 18 Q16 21.5 12.5 18 Z" fill="#A7F3D0" />
        </svg>
      );
    case 'wool':
      return (
        <svg viewBox="0 0 32 32" className={className}>
          <circle cx="12" cy="16" r="6" fill="#F8FAFC" stroke="#7C3AED" strokeWidth="1.5" />
          <circle cx="20" cy="16" r="6" fill="#F8FAFC" stroke="#7C3AED" strokeWidth="1.5" />
          <circle cx="16" cy="12" r="5.5" fill="#FFFFFF" stroke="#7C3AED" strokeWidth="1.5" />
          <circle cx="16" cy="19" r="5.5" fill="#F3E8FF" stroke="#7C3AED" strokeWidth="1.5" />
        </svg>
      );
    case 'horseRides':
      return (
        <svg viewBox="0 0 32 32" className={className}>
          {/* Golden lucky horseshoe & meadow ribbon pass */}
          <path
            d="M9 11 C9 21, 12 25, 16 25 C20 25, 23 21, 23 11"
            fill="none"
            stroke="#B45309"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path
            d="M9 11 C9 21, 12 25, 16 25 C20 25, 23 21, 23 11"
            fill="none"
            stroke="#FBBF24"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="16" cy="12" r="3" fill="#2D5A27" />
          <path d="M14.5 12 L16 13.5 L17.8 11" stroke="#FBF7EE" strokeWidth="1.2" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'yarn':
      return (
        <svg viewBox="0 0 32 32" className={className}>
          {/* Knitting needle peeking behind yarn ball */}
          <line x1="6" y1="26" x2="26" y2="6" stroke="#A16207" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="26.5" cy="5.5" r="2.1" fill="#F59E0B" stroke="#78350F" strokeWidth="1" />
          {/* Spun wool yarn ball */}
          <circle cx="16" cy="17" r="9.5" fill="#A855F7" stroke="#6B21A8" strokeWidth="1.6" />
          <path d="M9 13 Q16 10 23 14" fill="none" stroke="#E9D5FF" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M8 18 Q16 14.5 24.5 18.5" fill="none" stroke="#D8B4FE" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M10.5 23 Q16 19.5 22.5 22.5" fill="none" stroke="#F3E8FF" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M12.5 8.8 Q15 16.5 11.5 24.5" fill="none" stroke="#7E22CE" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M19.5 8.8 Q17.5 16.5 20.5 24.5" fill="none" stroke="#7E22CE" strokeWidth="1.3" strokeLinecap="round" />
          {/* Trailing yarn tail */}
          <path d="M23.5 22.5 Q27 24 26 27.5" fill="none" stroke="#9333EA" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'blanket':
      return (
        <svg viewBox="0 0 32 32" className={className}>
          {/* Folded cozy wool farmhouse blanket */}
          <rect x="5" y="13" width="22" height="12" rx="3" fill="#B45309" stroke="#78350F" strokeWidth="1.5" />
          <rect x="6" y="7" width="20" height="10" rx="3" fill="#F59E0B" stroke="#78350F" strokeWidth="1.5" />
          {/* Woven cream & crimson stripes */}
          <line x1="7" y1="10.5" x2="25" y2="10.5" stroke="#FEF3C7" strokeWidth="1.8" />
          <line x1="7" y1="13.5" x2="25" y2="13.5" stroke="#DC2626" strokeWidth="1.5" />
          <line x1="12" y1="7.5" x2="12" y2="16.5" stroke="#FEF3C7" strokeWidth="1.4" opacity="0.85" />
          <line x1="20" y1="7.5" x2="20" y2="16.5" stroke="#FEF3C7" strokeWidth="1.4" opacity="0.85" />
          {/* Fringe tassels along bottom */}
          <path d="M7.5 25 V28.5 M11.5 25 V28.5 M16 25 V28.5 M20.5 25 V28.5 M24.5 25 V28.5" stroke="#D97706" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'sweater':
      return (
        <svg viewBox="0 0 32 32" className={className}>
          {/* Cozy autumn knit sweater */}
          <path
            d="M11 6 L6 10 L3.5 19 L7.5 20.5 L9.5 14 V26 H22.5 V14 L24.5 20.5 L28.5 19 L26 10 L21 6 Q16 9 11 6 Z"
            fill="#C2410C"
            stroke="#7C2D12"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Ribbed cream collar */}
          <path d="M11.5 6.5 Q16 10 20.5 6.5" fill="none" stroke="#FEF3C7" strokeWidth="2.2" strokeLinecap="round" />
          {/* Cozy chevron autumn knit stripe */}
          <path d="M10.5 15 L13.2 12.8 L16 15 L18.8 12.8 L21.5 15" fill="none" stroke="#FDE68A" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="10.2" y1="19" x2="21.8" y2="19" stroke="#FDBA74" strokeWidth="1.6" />
          <line x1="10.2" y1="24" x2="21.8" y2="24" stroke="#FEF3C7" strokeWidth="1.8" />
        </svg>
      );
    case 'socks':
      return (
        <svg viewBox="0 0 32 32" className={className}>
          {/* Back sock */}
          <path
            d="M16 6 H23 V16.5 L27.5 20.5 C29 22 28.5 25 26 25.8 L20.5 27 C18.2 27.4 16 25.6 16 23.2 Z"
            fill="#D97706"
            stroke="#78350F"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Front sock */}
          <path
            d="M7 7 H14 V17.5 L18.5 21.5 C20 23 19.5 26 17 26.8 L11.5 28 C9.2 28.4 7 26.6 7 24.2 Z"
            fill="#F59E0B"
            stroke="#78350F"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Ribbed cuffs & heel stripes */}
          <rect x="7" y="7" width="7" height="3" rx="0.8" fill="#FEF3C7" stroke="#78350F" strokeWidth="1.1" />
          <rect x="16" y="6" width="7" height="3" rx="0.8" fill="#FEF3C7" stroke="#78350F" strokeWidth="1.1" />
          <line x1="7.5" y1="13" x2="13.5" y2="13" stroke="#B45309" strokeWidth="1.5" />
          <circle cx="17.2" cy="24.2" r="2.1" fill="#FEF3C7" />
        </svg>
      );
    case 'winterHat':
      return (
        <svg viewBox="0 0 32 32" className={className}>
          {/* Fluffy pom-pom on top */}
          <circle cx="16" cy="6.8" r="3.4" fill="#FFFDF7" stroke="#0369A1" strokeWidth="1.4" />
          {/* Knit beanie dome */}
          <path
            d="M6.5 21 C6.5 12.5, 10.5 8.8, 16 8.8 C21.5 8.8, 25.5 12.5, 25.5 21 Z"
            fill="#0284C7"
            stroke="#0C4A6E"
            strokeWidth="1.5"
          />
          {/* Winter zig-zag knit band */}
          <path d="M8 16.5 L10.7 14 L13.4 16.5 L16 14 L18.6 16.5 L21.3 14 L24 16.5" fill="none" stroke="#E0F2FE" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          {/* Folded ribbed cuff */}
          <rect x="5" y="20" width="22" height="6.2" rx="3" fill="#FFFDF7" stroke="#0C4A6E" strokeWidth="1.5" />
          <path d="M9.5 20.6 V25.6 M13.8 20.6 V25.6 M18.2 20.6 V25.6 M22.5 20.6 V25.6" stroke="#BAE6FD" strokeWidth="1.3" />
        </svg>
      );
    case 'scarf':
      return (
        <svg viewBox="0 0 32 32" className={className}>
          {/* Hanging scarf tail */}
          <path d="M18 14 H24.5 V26.5 H18 Z" fill="#B91C1C" stroke="#7F1D1D" strokeWidth="1.4" strokeLinejoin="round" />
          {/* Wrapped neck loop */}
          <rect x="5" y="7" width="22" height="9" rx="4.2" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.5" />
          {/* Front draped tail */}
          <rect x="8.5" y="13.5" width="7.5" height="12.5" rx="2" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.5" />
          {/* Festive gold & cream stripes */}
          <line x1="9" y1="18" x2="15.5" y2="18" stroke="#FEF08A" strokeWidth="1.8" />
          <line x1="9" y1="21.5" x2="15.5" y2="21.5" stroke="#FFFDF7" strokeWidth="1.5" />
          <line x1="18.5" y1="20.5" x2="24" y2="20.5" stroke="#FEF08A" strokeWidth="1.6" />
          {/* Fringe */}
          <path d="M9.5 26 V29 M12.2 26 V29 M15 26 V29 M19.5 26.5 V29 M23 26.5 V29" stroke="#F59E0B" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case 'gloves':
      return (
        <svg viewBox="0 0 32 32" className={className}>
          {/* Back cozy mitten/glove */}
          <path
            d="M17 11 C17 7.5, 24.5 7.5, 24.5 11.5 V22.5 H17 V18.5 L14.5 16.5 C13.5 15.5, 14.5 13.5, 16 14.2 L17 14.8 Z"
            fill="#1D4ED8"
            stroke="#1E3A8A"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Front cozy mitten/glove */}
          <path
            d="M7.5 12 C7.5 8.2, 15.5 8.2, 15.5 12.2 V15.2 L17.5 14.2 C19 13.6, 20 15.6, 18.8 16.8 L15.5 19.5 V23.5 H7.5 Z"
            fill="#3B82F6"
            stroke="#1E3A8A"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Ribbed white cuffs */}
          <rect x="6.8" y="22.5" width="9.4" height="4" rx="1.6" fill="#EFF6FF" stroke="#1E3A8A" strokeWidth="1.3" />
          <rect x="16.4" y="21.5" width="8.6" height="3.8" rx="1.5" fill="#DBEAFE" stroke="#1E3A8A" strokeWidth="1.2" />
          {/* Cute snowflake dot */}
          <circle cx="11.5" cy="15.5" r="1.5" fill="#EFF6FF" />
        </svg>
      );
  }
};

export const AnimalIcon: React.FC<{ type: AnimalType; variant?: number; className?: string }> = ({
  type,
  variant = 0,
  className = 'w-7 h-7',
}) => {
  const v = ((variant % 4) + 4) % 4;
  switch (type) {
    case 'chickens': {
      const palettes = [
        { body: '#FFF7ED', head: '#FFFBEB', wing: '#FEF3C7', wingStroke: '#D97706', stroke: '#9A3412' },
        { body: '#D97742', head: '#E68A54', wing: '#B45309', wingStroke: '#7C2D12', stroke: '#6B2D12' },
        { body: '#FDE68A', head: '#FEF3C7', wing: '#F59E0B', wingStroke: '#B45309', stroke: '#92400E' },
        { body: '#E2E8F0', head: '#F8FAFC', wing: '#94A3B8', wingStroke: '#475569', stroke: '#334155' },
      ];
      const p = palettes[v];
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          {/* Red comb */}
          <path d="M15 9 C15 6, 18 6, 18 8.5 C19 6, 22 6.5, 21.5 9.5 Z" fill="#DC2626" />
          {/* Warm hen head & body */}
          <ellipse cx="18" cy="22" rx="10" ry="8.5" fill={p.body} stroke={p.stroke} strokeWidth="1.6" />
          <circle cx="18" cy="14" r="6.5" fill={p.head} stroke={p.stroke} strokeWidth="1.6" />
          {/* Wing */}
          <path d="M12 21 Q18 27 24 21" stroke={p.wingStroke} strokeWidth="1.5" fill={p.wing} />
          {/* Eyes & beak */}
          <circle cx="15.5" cy="13.5" r="1.2" fill="#2B241A" />
          <circle cx="20.5" cy="13.5" r="1.2" fill="#2B241A" />
          <path d="M16.5 15.8 L18 18.5 L19.5 15.8 Z" fill="#EA580C" />
          <circle cx="18" cy="19.3" r="1.1" fill="#DC2626" />
        </svg>
      );
    }
    case 'cows': {
      const palettes = [
        { head: '#FFFFFF', patch: '#1E293B', ear: '#F8FAFC', stroke: '#334155', muzzle: '#FBCFE8', muzzleStroke: '#9D174D' },
        { head: '#E6BE94', patch: '#8C5327', ear: '#D9A773', stroke: '#5C3A1E', muzzle: '#F5C2C7', muzzleStroke: '#88344B' },
        { head: '#FFF8EC', patch: '#7C4A27', ear: '#F5E6D0', stroke: '#4A2C16', muzzle: '#FBCFE8', muzzleStroke: '#9D174D' },
        { head: '#F8EAE2', patch: '#A8553A', ear: '#EED6C9', stroke: '#6B2F1D', muzzle: '#F9C6D0', muzzleStroke: '#9D174D' },
      ];
      const p = palettes[v];
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          {/* Ears & little horns */}
          <ellipse cx="8.5" cy="14" rx="3.5" ry="2" transform="rotate(-20 8.5 14)" fill={p.ear} stroke={p.stroke} strokeWidth="1.4" />
          <ellipse cx="27.5" cy="14" rx="3.5" ry="2" transform="rotate(20 27.5 14)" fill={p.ear} stroke={p.stroke} strokeWidth="1.4" />
          <path d="M12 10 Q10.5 6.5 13 6" stroke="#D6B98C" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          <path d="M24 10 Q25.5 6.5 23 6" stroke="#D6B98C" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          {/* Head */}
          <rect x="9.5" y="10" width="17" height="16" rx="7" fill={p.head} stroke={p.stroke} strokeWidth="1.6" />
          {/* Coat patch */}
          <path
            d={v % 2 === 0 ? 'M11 11.5 Q16 11 16.5 16 Q12 17.5 10.2 14.5 Z' : 'M25 11.5 Q20 11 19.5 16 Q24 17.5 25.8 14.5 Z'}
            fill={p.patch}
          />
          {/* Pink muzzle */}
          <ellipse cx="18" cy="23.5" rx="7.5" ry="4.8" fill={p.muzzle} stroke={p.muzzleStroke} strokeWidth="1.3" />
          <circle cx="15" cy="23.2" r="1.1" fill="#831843" />
          <circle cx="21" cy="23.2" r="1.1" fill="#831843" />
          {/* Eyes */}
          <circle cx="14" cy="16.2" r="1.3" fill="#0F172A" />
          <circle cx="22" cy="16.2" r="1.3" fill="#0F172A" />
        </svg>
      );
    }
    case 'goats': {
      const palettes = [
        { face: '#F5EBDC', ear: '#E7D7C1', beard: '#D6C2A5', stroke: '#785A3C' },
        { face: '#DFB07C', ear: '#C9935B', beard: '#B47942', stroke: '#6B421D' },
        { face: '#FFFFFF', ear: '#F1F5F9', beard: '#E2E8F0', stroke: '#64748B' },
        { face: '#D5D9E0', ear: '#94A3B8', beard: '#64748B', stroke: '#475569' },
      ];
      const p = palettes[v];
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          {/* Curved goat horns */}
          <path d="M13 11 Q10 5 14 4.5" stroke="#78716C" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          <path d="M23 11 Q26 5 22 4.5" stroke="#78716C" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          {/* Floppy ears */}
          <ellipse cx="8.5" cy="15.5" rx="3.8" ry="1.8" transform="rotate(-35 8.5 15.5)" fill={p.ear} stroke={p.stroke} strokeWidth="1.4" />
          <ellipse cx="27.5" cy="15.5" rx="3.8" ry="1.8" transform="rotate(35 27.5 15.5)" fill={p.ear} stroke={p.stroke} strokeWidth="1.4" />
          {/* Face */}
          <path d="M11 13 C11 9.5, 25 9.5, 25 13 L23.5 23.5 C23 26.5, 13 26.5, 12.5 23.5 Z" fill={p.face} stroke={p.stroke} strokeWidth="1.6" />
          {/* Little chin beard */}
          <path d="M15.5 26 L18 31 L20.5 26 Z" fill={p.beard} stroke={p.stroke} strokeWidth="1.2" strokeLinejoin="round" />
          {/* Eyes & nose */}
          <circle cx="14.5" cy="16.5" r="1.2" fill="#2B241A" />
          <circle cx="21.5" cy="16.5" r="1.2" fill="#2B241A" />
          <path d="M16 22.5 L18 24 L20 22.5" stroke={p.stroke} strokeWidth="1.4" strokeLinecap="round" fill="none" />
        </svg>
      );
    }
    case 'sheep': {
      const palettes = [
        { wool: '#FFFFFF', woolLow: '#F8FAFC', face: '#3F3A36', stroke: '#64748B' },
        { wool: '#FEF9E7', woolLow: '#FDE68A', face: '#574233', stroke: '#A16207' },
        { wool: '#E2E8F0', woolLow: '#CBD5E1', face: '#334155', stroke: '#475569' },
        { wool: '#FFF1F2', woolLow: '#FFE4E6', face: '#4B3632', stroke: '#9F5C6A' },
      ];
      const p = palettes[v];
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          {/* Fluffy wool halo */}
          <circle cx="11" cy="16" r="6" fill={p.wool} stroke={p.stroke} strokeWidth="1.3" />
          <circle cx="25" cy="16" r="6" fill={p.wool} stroke={p.stroke} strokeWidth="1.3" />
          <circle cx="18" cy="11" r="6.5" fill={p.wool} stroke={p.stroke} strokeWidth="1.3" />
          <circle cx="13" cy="23" r="5.5" fill={p.woolLow} stroke={p.stroke} strokeWidth="1.3" />
          <circle cx="23" cy="23" r="5.5" fill={p.woolLow} stroke={p.stroke} strokeWidth="1.3" />
          {/* Dark ears */}
          <ellipse cx="9.5" cy="18.5" rx="3.2" ry="1.8" transform="rotate(-18 9.5 18.5)" fill={p.face} />
          <ellipse cx="26.5" cy="18.5" rx="3.2" ry="1.8" transform="rotate(18 26.5 18.5)" fill={p.face} />
          {/* Sweet dark sheep face */}
          <ellipse cx="18" cy="20.5" rx="6.2" ry="7.2" fill={p.face} />
          {/* Top wool tuft */}
          <circle cx="15.5" cy="13.5" r="3" fill={p.wool} />
          <circle cx="18.5" cy="12.8" r="3.2" fill={p.wool} />
          <circle cx="21" cy="13.8" r="2.7" fill={p.wool} />
          {/* Eyes & smile */}
          <circle cx="15.7" cy="19.5" r="1.2" fill="#F8FAFC" />
          <circle cx="20.3" cy="19.5" r="1.2" fill="#F8FAFC" />
          <path d="M16.5 23.5 Q18 25 19.5 23.5" stroke="#E2E8F0" strokeWidth="1.3" strokeLinecap="round" fill="none" />
        </svg>
      );
    }
    case 'horses': {
      const palettes = [
        { head: '#B45309', ear: '#92400E', mane: '#451A03', blaze: '#FEF3C7', muzzle: '#D97706', stroke: '#451A03' },
        { head: '#D99B38', ear: '#B7791F', mane: '#FEF3C7', blaze: '#FFFDF7', muzzle: '#EAB308', stroke: '#78350F' },
        { head: '#E2E8F0', ear: '#CBD5E1', mane: '#64748B', blaze: '#FFFFFF', muzzle: '#CBD5E1', stroke: '#475569' },
        { head: '#5C3317', ear: '#43230E', mane: '#1C1917', blaze: '#FEF3C7', muzzle: '#7C4A27', stroke: '#291508' },
      ];
      const p = palettes[v];
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          {/* Ears */}
          <path d="M11.5 13 L10 5.5 L15.5 10 Z" fill={p.ear} stroke={p.stroke} strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M24.5 13 L26 5.5 L20.5 10 Z" fill={p.ear} stroke={p.stroke} strokeWidth="1.3" strokeLinejoin="round" />
          {/* Forelock mane */}
          <path d="M15 9.5 Q18 14 21 9.5 L18 15 Z" fill={p.mane} />
          {/* Horse head */}
          <path d="M11 13 C11 9.5, 25 9.5, 25 13 L23.5 25 C23 28.5, 13 28.5, 12.5 25 Z" fill={p.head} stroke={p.stroke} strokeWidth="1.5" />
          {/* White blaze down nose */}
          <path d="M17 12.5 L19 12.5 L19.6 22.5 L16.4 22.5 Z" fill={p.blaze} />
          {/* Soft muzzle */}
          <ellipse cx="18" cy="25.5" rx="5.5" ry="3.4" fill={p.muzzle} stroke={p.stroke} strokeWidth="1.2" />
          <circle cx="16" cy="25.2" r="0.9" fill={p.stroke} />
          <circle cx="20" cy="25.2" r="0.9" fill={p.stroke} />
          {/* Eyes */}
          <circle cx="14" cy="17" r="1.2" fill="#1C1917" />
          <circle cx="22" cy="17" r="1.2" fill="#1C1917" />
        </svg>
      );
    }
    case 'pigs': {
      const palettes = [
        { head: '#FBC8CE', ear: '#F4A5AE', snout: '#F48FB1', stroke: '#9D4E59', spot: null as string | null },
        { head: '#FCE7DC', ear: '#57534E', snout: '#F4A5AE', stroke: '#57534E', spot: '#44403C' },
        { head: '#F4B89B', ear: '#DF9573', snout: '#E89588', stroke: '#8C4327', spot: null as string | null },
        { head: '#FAD4DE', ear: '#E899B0', snout: '#F07FA0', stroke: '#8E3E56', spot: '#9D4E59' },
      ];
      const p = palettes[v];
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          {/* Floppy ears */}
          <path d="M9 14 Q6.5 8 13.5 10 Z" fill={p.ear} stroke={p.stroke} strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M27 14 Q29.5 8 22.5 10 Z" fill={p.ear} stroke={p.stroke} strokeWidth="1.4" strokeLinejoin="round" />
          {/* Chubby rosy head */}
          <circle cx="18" cy="19.5" r="10.5" fill={p.head} stroke={p.stroke} strokeWidth="1.6" />
          {p.spot && <circle cx="13" cy="14.5" r="3.4" fill={p.spot} opacity="0.55" />}
          {/* Little bristle tuft on top */}
          <path d="M15.5 9.2 L16.5 7 M18 8.8 L18 6.5 M20.5 9.2 L19.5 7" stroke={p.stroke} strokeWidth="1.2" strokeLinecap="round" />
          {/* Snout */}
          <ellipse cx="18" cy="22.5" rx="5.6" ry="4" fill={p.snout} stroke={p.stroke} strokeWidth="1.4" />
          <ellipse cx="16.1" cy="22.5" rx="1.1" ry="1.6" fill="#7B2D3E" />
          <ellipse cx="19.9" cy="22.5" rx="1.1" ry="1.6" fill="#7B2D3E" />
          {/* Bright eyes */}
          <circle cx="13.8" cy="16.8" r="1.3" fill="#2B241A" />
          <circle cx="22.2" cy="16.8" r="1.3" fill="#2B241A" />
        </svg>
      );
    }
    case 'sheepdog': {
      const palettes = [
        { coat: '#1F2937', stroke: '#0F172A' },
        { coat: '#6B3E26', stroke: '#3F2212' },
        { coat: '#9A4E28', stroke: '#5C2B12' },
        { coat: '#475569', stroke: '#1E293B' },
      ];
      const p = palettes[v];
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          {/* Border Collie folded ears */}
          <path d="M10 13 Q6 10 7.5 19 L12 16 Z" fill={p.coat} stroke={p.stroke} strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M26 13 Q30 10 28.5 19 L24 16 Z" fill={p.coat} stroke={p.stroke} strokeWidth="1.3" strokeLinejoin="round" />
          {/* Head */}
          <circle cx="18" cy="19" r="10" fill={p.coat} stroke={p.stroke} strokeWidth="1.5" />
          {/* White Border Collie blaze & muzzle */}
          <path d="M16.5 9.5 L19.5 9.5 L21 19 L24.5 23 C23.5 27.5, 12.5 27.5, 11.5 23 L15 19 Z" fill="#FFFFFF" />
          {/* Nose & happy smile */}
          <ellipse cx="18" cy="22.5" rx="2.6" ry="1.9" fill="#111827" />
          <path d="M15.8 25.5 Q18 27.5 20.2 25.5" stroke="#4B5563" strokeWidth="1.3" strokeLinecap="round" fill="none" />
          {/* Warm brown eyes */}
          <circle cx="13.8" cy="17.2" r="1.4" fill="#FDE68A" />
          <circle cx="13.8" cy="17.2" r="0.8" fill="#1C1917" />
          <circle cx="22.2" cy="17.2" r="1.4" fill="#FDE68A" />
          <circle cx="22.2" cy="17.2" r="0.8" fill="#1C1917" />
        </svg>
      );
    }
    case 'ducks': {
      const palettes = [
        { head: '#FFFFFF', body: '#FFFFFF', wing: '#F1F5F9', stroke: '#64748B', bill: '#F97316', billStroke: '#C2410C' },
        { head: '#15803D', body: '#D6B898', wing: '#926239', stroke: '#4A321F', bill: '#FACC15', billStroke: '#A16207' },
        { head: '#F5D08A', body: '#F3C77F', wing: '#D99B38', stroke: '#92400E', bill: '#EA580C', billStroke: '#9A3412' },
        { head: '#64748B', body: '#CBD5E1', wing: '#94A3B8', stroke: '#334155', bill: '#F59E0B', billStroke: '#B45309' },
      ];
      const p = palettes[v];
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          {/* Sparkling pond ripple */}
          <ellipse cx="18" cy="28.5" rx="13" ry="3.5" fill="#BAE6FD" />
          {/* Plump duck body */}
          <ellipse cx="18.5" cy="23" rx="10.5" ry="6.8" fill={p.body} stroke={p.stroke} strokeWidth="1.4" />
          {/* Wing curve */}
          <path d="M13 22 Q19 26.5 26 21.5" fill={p.wing} stroke={p.stroke} strokeWidth="1.3" />
          {/* Neck & round head */}
          <circle cx="14.5" cy="13.5" r="6" fill={p.head} stroke={p.stroke} strokeWidth="1.4" />
          {/* Bright orange/gold duck bill */}
          <path d="M9.5 14 Q4.5 14.5 5 16.5 Q7.5 18 11.2 16.5 Z" fill={p.bill} stroke={p.billStroke} strokeWidth="1.2" />
          {/* Friendly eye */}
          <circle cx="13" cy="12.4" r="1.3" fill="#0F172A" />
          <circle cx="13.4" cy="12" r="0.45" fill="#FFFFFF" />
        </svg>
      );
    }
    case 'owls': {
      const palettes = [
        { body: '#D4A373', stroke: '#78350F', disc: '#FFFDF7' },
        { body: '#E2E8F0', stroke: '#475569', disc: '#FFFFFF' },
        { body: '#B86E43', stroke: '#6B2F12', disc: '#FFF7ED' },
        { body: '#A8A29E', stroke: '#44403C', disc: '#FAFAF9' },
      ];
      const p = palettes[v];
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          {/* Barn Owl wings & body */}
          <ellipse cx="18" cy="22.5" rx="9.5" ry="9" fill={p.body} stroke={p.stroke} strokeWidth="1.5" />
          <ellipse cx="18" cy="24" rx="6.2" ry="6.5" fill={p.disc} />
          {/* Iconic Barn Owl heart-shaped white facial disc */}
          <path
            d="M18 8.5 C12.5 8.5, 9 11.5, 9.5 16 C10 19.5, 14 21.5, 18 22.8 C22 21.5, 26 19.5, 26.5 16 C27 11.5, 23.5 8.5, 18 8.5 Z"
            fill={p.disc}
            stroke={p.stroke}
            strokeWidth="1.6"
          />
          {/* Gentle dark barn owl eyes */}
          <circle cx="14.2" cy="15.2" r="2.1" fill="#1C1917" />
          <circle cx="14.8" cy="14.5" r="0.65" fill="#FFFFFF" />
          <circle cx="21.8" cy="15.2" r="2.1" fill="#1C1917" />
          <circle cx="22.4" cy="14.5" r="0.65" fill="#FFFFFF" />
          {/* Small curved beak */}
          <path d="M16.8 17.4 L18 20.2 L19.2 17.4 Z" fill="#D97706" />
          {/* Tiny talons */}
          <path d="M14.5 31 L14.5 33 M21.5 31 L21.5 33" stroke={p.stroke} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    }
    case 'bulls': {
      const palettes = [
        { body: '#8B3A22', shoulder: '#6D2B18', face: '#FFF8EC', muzzle: '#E5B299', stroke: '#4A1D10' },
        { body: '#27272A', shoulder: '#18181B', face: '#3F3F46', muzzle: '#71717A', stroke: '#09090B' },
        { body: '#A15424', shoulder: '#7C3D18', face: '#B96B35', muzzle: '#E5B89B', stroke: '#4E230B' },
        { body: '#57534E', shoulder: '#44403C', face: '#E7E5E4', muzzle: '#D6B6A3', stroke: '#292524' },
      ];
      const p = palettes[v];
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          {/* Sturdy legs */}
          <rect x="11" y="25" width="3.2" height="7" rx="1.2" fill={p.shoulder} />
          <rect x="21.8" y="25" width="3.2" height="7" rx="1.2" fill={p.shoulder} />
          {/* Broad muscular bull shoulders */}
          <ellipse cx="18" cy="21" rx="10.5" ry="7.8" fill={p.body} stroke={p.stroke} strokeWidth="1.5" />
          <ellipse cx="18" cy="17.5" rx="8.5" ry="5.5" fill={p.shoulder} />
          {/* Sweeping curved ivory rodeo horns */}
          <path
            d="M11 12.5 Q5 11.2 4.2 6.2 Q7.8 9.2 12.5 10.6 Z"
            fill="#FEF3C7"
            stroke="#92400E"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <path
            d="M25 12.5 Q31 11.2 31.8 6.2 Q28.2 9.2 23.5 10.6 Z"
            fill="#FEF3C7"
            stroke="#92400E"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          {/* Ears */}
          <ellipse cx="9.2" cy="14.2" rx="3" ry="1.6" fill={p.body} stroke={p.stroke} strokeWidth="1.1" transform="rotate(-18 9.2 14.2)" />
          <ellipse cx="26.8" cy="14.2" rx="3" ry="1.6" fill={p.body} stroke={p.stroke} strokeWidth="1.1" transform="rotate(18 26.8 14.2)" />
          {/* Strong bull head */}
          <rect x="11.5" y="10.2" width="13" height="12.2" rx="5.2" fill={p.face} stroke={p.stroke} strokeWidth="1.5" />
          {/* Broad muzzle */}
          <ellipse cx="18" cy="20.4" rx="5.6" ry="3.4" fill={p.muzzle} stroke={p.stroke} strokeWidth="1.2" />
          <circle cx="15.8" cy="20" r="1" fill={p.stroke} />
          <circle cx="20.2" cy="20" r="1" fill={p.stroke} />
          {/* Gold brass rodeo nose ring */}
          <circle cx="18" cy="22.8" r="1.9" fill="none" stroke="#F59E0B" strokeWidth="1.5" />
          {/* Determined friendly eyes */}
          <circle cx="14.6" cy="15" r="1.45" fill="#1C1917" />
          <circle cx="15.0" cy="14.5" r="0.5" fill="#FFFFFF" />
          <circle cx="21.4" cy="15" r="1.45" fill="#1C1917" />
          <circle cx="21.8" cy="14.5" r="0.5" fill="#FFFFFF" />
        </svg>
      );
    }
  }
};

export const ScarecrowIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
    {/* Wooden T-post */}
    <rect x="16.5" y="13" width="3" height="20" rx="1" fill="#8C5A34" />
    <rect x="5" y="16" width="26" height="3" rx="1" fill="#8C5A34" />
    {/* Straw cuffs */}
    <path d="M5 17.5 L2.5 15.5 M5 17.5 L2.5 19.5 M31 17.5 L33.5 15.5 M31 17.5 L33.5 19.5" stroke="#EAB308" strokeWidth="1.8" strokeLinecap="round" />
    {/* Plaid flannel shirt */}
    <path d="M10 15.5 H26 L24 25.5 H12 Z" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.3" strokeLinejoin="round" />
    <path d="M15 16 V25 M21 16 V25 M11.5 20 H24.5" stroke="#FDE047" strokeWidth="1.1" opacity="0.85" />
    {/* Burlap head */}
    <circle cx="18" cy="11.5" r="4.8" fill="#E7C896" stroke="#855E2F" strokeWidth="1.3" />
    <circle cx="16.3" cy="11" r="0.8" fill="#292524" />
    <circle cx="19.7" cy="11" r="0.8" fill="#292524" />
    <path d="M16 13.4 Q18 14.8 20 13.4" stroke="#78350F" strokeWidth="1.1" fill="none" strokeLinecap="round" />
    {/* Straw sun hat */}
    <ellipse cx="18" cy="8" rx="8.5" ry="2.2" fill="#F59E0B" stroke="#92400E" strokeWidth="1.2" />
    <path d="M13 8 L14.5 3.5 H21.5 L23 8 Z" fill="#FBBF24" stroke="#92400E" strokeWidth="1.2" strokeLinejoin="round" />
  </svg>
);

export const FARMER_AVATAR_OPTIONS: { id: FarmerProfile['avatarId']; label: string }[] = [
  { id: 'sunflower', label: 'Sunflower' },
  { id: 'barn', label: 'Red Barn' },
  { id: 'tractor', label: 'Tractor' },
  { id: 'chick', label: 'Little Chick' },
  { id: 'strawberry', label: 'Strawberry' },
  { id: 'cow', label: 'Spotted Cow' },
  { id: 'pig', label: 'Rosy Pig' },
  { id: 'sheep', label: 'Fluffy Lamb' },
  { id: 'horse', label: 'Pony' },
  { id: 'duck', label: 'Pond Duck' },
  { id: 'owl', label: 'Barn Owl' },
  { id: 'dog', label: 'Farm Pup' },
  { id: 'goat', label: 'Billy Goat' },
  { id: 'pumpkin', label: 'Pumpkin' },
  { id: 'carrot', label: 'Carrot' },
];

export const FarmerAvatarBadge: React.FC<{ avatarId: FarmerProfile['avatarId']; className?: string }> = ({
  avatarId,
  className = 'w-9 h-9',
}) => {
  switch (avatarId) {
    case 'sunflower':
      return (
        <svg viewBox="0 0 36 36" className={className}>
          <circle cx="18" cy="18" r="17" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <ellipse key={deg} cx="18" cy="8.5" rx="3" ry="5.5" fill="#F59E0B" transform={`rotate(${deg} 18 18)`} />
          ))}
          <circle cx="18" cy="18" r="5.5" fill="#78350F" />
        </svg>
      );
    case 'barn':
      return (
        <svg viewBox="0 0 36 36" className={className}>
          <circle cx="18" cy="18" r="17" fill="#E6F2EA" stroke="#2D5A27" strokeWidth="1.5" />
          <path d="M18 8 L26 14 L29 20 L7 20 L10 14 Z" fill="#57392A" />
          <rect x="10" y="19" width="16" height="10" fill="#B83B2E" />
          <rect x="15" y="22" width="6" height="7" fill="#FBF7EE" />
        </svg>
      );
    case 'tractor':
      return (
        <svg viewBox="0 0 36 36" className={className}>
          <circle cx="18" cy="18" r="17" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="1.5" />
          <rect x="10" y="15" width="15" height="8" rx="2" fill="#DC2626" />
          <rect x="12" y="10" width="7" height="6" rx="1" fill="#FBF7EE" stroke="#DC2626" strokeWidth="1.5" />
          <circle cx="13" cy="24" r="4.5" fill="#2B241A" stroke="#FACC15" strokeWidth="1.5" />
          <circle cx="24" cy="25" r="3" fill="#2B241A" stroke="#FACC15" strokeWidth="1.2" />
        </svg>
      );
    case 'chick':
      return (
        <svg viewBox="0 0 36 36" className={className}>
          <circle cx="18" cy="18" r="17" fill="#FEF9C3" stroke="#CA8A04" strokeWidth="1.5" />
          <circle cx="18" cy="20" r="8" fill="#FACC15" />
          <circle cx="15" cy="18" r="1.3" fill="#2B241A" />
          <circle cx="21" cy="18" r="1.3" fill="#2B241A" />
          <path d="M16.5 21 L18 23.5 L19.5 21 Z" fill="#EA580C" />
        </svg>
      );
    case 'strawberry':
      return (
        <svg viewBox="0 0 36 36" className={className}>
          <circle cx="18" cy="18" r="17" fill="#FEE2E2" stroke="#DC2626" strokeWidth="1.5" />
          <path d="M18 28 C12 24, 10 18, 12 13 C14 10, 22 10, 24 13 C26 18, 24 24, 18 28 Z" fill="#DC2626" />
          <path d="M13 12 L18 8 L23 12 L18 14 Z" fill="#4D9B45" />
        </svg>
      );
    case 'cow':
      return (
        <svg viewBox="0 0 36 36" className={className}>
          <circle cx="18" cy="18" r="17" fill="#EEF8EB" stroke="#2D5A27" strokeWidth="1.5" />
          {/* Little horns & ears */}
          <path d="M12 12 C11 8.5, 13.5 8, 14.5 10.5" fill="#FDE68A" stroke="#92400E" strokeWidth="1.1" />
          <path d="M24 12 C25 8.5, 22.5 8, 21.5 10.5" fill="#FDE68A" stroke="#92400E" strokeWidth="1.1" />
          <ellipse cx="9.5" cy="14.5" rx="3.5" ry="2.2" transform="rotate(-18 9.5 14.5)" fill="#2B241A" />
          <ellipse cx="26.5" cy="14.5" rx="3.5" ry="2.2" transform="rotate(18 26.5 14.5)" fill="#FFFFFF" stroke="#2B241A" strokeWidth="1.1" />
          {/* Head & spot */}
          <ellipse cx="18" cy="18" rx="8.2" ry="7.6" fill="#FFFFFF" stroke="#2B241A" strokeWidth="1.2" />
          <path d="M11.5 13.5 C15 12, 17 15, 14.8 18 C12.5 19.5, 10.2 17.5, 11.5 13.5 Z" fill="#2B241A" />
          {/* Eyes */}
          <circle cx="14.8" cy="16.5" r="1.3" fill="#2B241A" />
          <circle cx="21.2" cy="16.5" r="1.3" fill="#2B241A" />
          <circle cx="14.4" cy="16" r="0.45" fill="#FFFFFF" />
          <circle cx="20.8" cy="16" r="0.45" fill="#FFFFFF" />
          {/* Rosy muzzle */}
          <ellipse cx="18" cy="23.2" rx="6.4" ry="4.1" fill="#F9A8D4" stroke="#BE185D" strokeWidth="1" />
          <circle cx="15.8" cy="22.8" r="1" fill="#831843" />
          <circle cx="20.2" cy="22.8" r="1" fill="#831843" />
        </svg>
      );
    case 'pig':
      return (
        <svg viewBox="0 0 36 36" className={className}>
          <circle cx="18" cy="18" r="17" fill="#FCE7F3" stroke="#DB2777" strokeWidth="1.5" />
          {/* Floppy ears */}
          <path d="M10 15 L8.5 9.5 L14.5 11.8 Z" fill="#F472B6" stroke="#BE185D" strokeWidth="1.1" strokeLinejoin="round" />
          <path d="M26 15 L27.5 9.5 L21.5 11.8 Z" fill="#F472B6" stroke="#BE185D" strokeWidth="1.1" strokeLinejoin="round" />
          {/* Round rosy face */}
          <circle cx="18" cy="19" r="8.6" fill="#FBCFE8" stroke="#DB2777" strokeWidth="1.2" />
          <circle cx="14.6" cy="16.8" r="1.3" fill="#2B241A" />
          <circle cx="21.4" cy="16.8" r="1.3" fill="#2B241A" />
          <circle cx="14.2" cy="16.3" r="0.45" fill="#FFFFFF" />
          <circle cx="21" cy="16.3" r="0.45" fill="#FFFFFF" />
          {/* Rosy cheeks */}
          <circle cx="12" cy="20.5" r="1.8" fill="#F472B6" opacity="0.45" />
          <circle cx="24" cy="20.5" r="1.8" fill="#F472B6" opacity="0.45" />
          {/* Cute snout */}
          <ellipse cx="18" cy="21.5" rx="4.4" ry="3.1" fill="#F472B6" stroke="#BE185D" strokeWidth="1.1" />
          <ellipse cx="16.6" cy="21.5" rx="0.8" ry="1.2" fill="#831843" />
          <ellipse cx="19.4" cy="21.5" rx="0.8" ry="1.2" fill="#831843" />
        </svg>
      );
    case 'sheep':
      return (
        <svg viewBox="0 0 36 36" className={className}>
          <circle cx="18" cy="18" r="17" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.5" />
          {/* Fluffy wool puffs */}
          <circle cx="18" cy="11.5" r="4.8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
          <circle cx="12.5" cy="14" r="4.4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
          <circle cx="23.5" cy="14" r="4.4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
          <circle cx="11.8" cy="20.2" r="4.2" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
          <circle cx="24.2" cy="20.2" r="4.2" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
          <circle cx="18" cy="24.2" r="4.6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
          {/* Little ears */}
          <ellipse cx="9.8" cy="17.5" rx="3.1" ry="1.7" transform="rotate(-15 9.8 17.5)" fill="#475569" />
          <ellipse cx="26.2" cy="17.5" rx="3.1" ry="1.7" transform="rotate(15 26.2 17.5)" fill="#475569" />
          {/* Sweet face */}
          <ellipse cx="18" cy="19.5" rx="5.8" ry="6.2" fill="#475569" />
          {/* Top wool tuft */}
          <circle cx="16" cy="13.5" r="2.5" fill="#FFFFFF" />
          <circle cx="19.6" cy="13.2" r="2.6" fill="#FFFFFF" />
          <circle cx="15.8" cy="18.6" r="1.2" fill="#FFFFFF" />
          <circle cx="20.2" cy="18.6" r="1.2" fill="#FFFFFF" />
          <circle cx="15.8" cy="18.6" r="0.6" fill="#1E293B" />
          <circle cx="20.2" cy="18.6" r="0.6" fill="#1E293B" />
          <path d="M16.8 22.3 Q18 23.6 19.2 22.3" fill="none" stroke="#F8FAFC" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case 'horse':
      return (
        <svg viewBox="0 0 36 36" className={className}>
          <circle cx="18" cy="18" r="17" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.5" />
          {/* Ears */}
          <path d="M12.5 13 L11 7.5 L15.5 10.5 Z" fill="#A16207" stroke="#713F12" strokeWidth="1.1" strokeLinejoin="round" />
          <path d="M23.5 13 L25 7.5 L20.5 10.5 Z" fill="#A16207" stroke="#713F12" strokeWidth="1.1" strokeLinejoin="round" />
          {/* Mane */}
          <path d="M15 9.5 Q18 7.5 21 9.5 Q19.5 13.5 16.5 13.5 Z" fill="#451A03" />
          {/* Pony face */}
          <path d="M11.5 15 C11.5 10.8, 24.5 10.8, 24.5 15 L23.5 23.5 C23.2 26.8, 12.8 26.8, 12.5 23.5 Z" fill="#B45309" stroke="#713F12" strokeWidth="1.2" />
          {/* White blaze */}
          <path d="M16.7 13.2 L19.3 13.2 L18.8 20.5 L17.2 20.5 Z" fill="#FFFBEB" />
          {/* Soft muzzle */}
          <ellipse cx="18" cy="24.2" rx="5.2" ry="3.4" fill="#FDE68A" stroke="#92400E" strokeWidth="1" />
          <circle cx="16.2" cy="23.8" r="0.85" fill="#713F12" />
          <circle cx="19.8" cy="23.8" r="0.85" fill="#713F12" />
          {/* Eyes */}
          <circle cx="14.6" cy="17.2" r="1.3" fill="#2B241A" />
          <circle cx="21.4" cy="17.2" r="1.3" fill="#2B241A" />
          <circle cx="14.2" cy="16.7" r="0.45" fill="#FFFFFF" />
          <circle cx="21" cy="16.7" r="0.45" fill="#FFFFFF" />
        </svg>
      );
    case 'duck':
      return (
        <svg viewBox="0 0 36 36" className={className}>
          <circle cx="18" cy="18" r="17" fill="#CCFBF1" stroke="#0F766E" strokeWidth="1.5" />
          {/* Pond ripple */}
          <path d="M8 26 Q13 24 18 26 Q23 28 28 26" fill="none" stroke="#14B8A6" strokeWidth="1.6" strokeLinecap="round" />
          {/* Duck body & head */}
          <ellipse cx="17.5" cy="23" rx="8.2" ry="5" fill="#FACC15" stroke="#CA8A04" strokeWidth="1.1" />
          <circle cx="19.5" cy="14.5" r="5.5" fill="#15803D" stroke="#14532D" strokeWidth="1.1" />
          {/* White collar ring */}
          <path d="M15.3 18.6 Q19.5 20.2 23.2 18.5" fill="none" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
          {/* Orange bill */}
          <ellipse cx="25.5" cy="15.2" rx="3.4" ry="1.8" fill="#F97316" stroke="#C2410C" strokeWidth="1" />
          {/* Eye */}
          <circle cx="20.6" cy="13.5" r="1.2" fill="#1E293B" />
          <circle cx="20.3" cy="13.1" r="0.4" fill="#FFFFFF" />
          {/* Wing */}
          <path d="M12.5 22 Q16.5 20.5 19.5 23.5 Q15.5 25.5 12.5 22 Z" fill="#EAB308" />
        </svg>
      );
    case 'owl':
      return (
        <svg viewBox="0 0 36 36" className={className}>
          <circle cx="18" cy="18" r="17" fill="#EDE9FE" stroke="#6D28D9" strokeWidth="1.5" />
          {/* Ear tufts */}
          <path d="M10.5 12.5 L9.5 8 L14.5 10.8 Z" fill="#92400E" />
          <path d="M25.5 12.5 L26.5 8 L21.5 10.8 Z" fill="#92400E" />
          {/* Owl body */}
          <ellipse cx="18" cy="19.2" rx="8.5" ry="9" fill="#B45309" stroke="#78350F" strokeWidth="1.2" />
          {/* Heart-shaped cream facial disc */}
          <path d="M18 13 C14 10.5, 10.2 14, 12 18.5 C13.2 21, 16.2 21.8, 18 22.8 C19.8 21.8, 22.8 21, 24 18.5 C25.8 14, 22 10.5, 18 13 Z" fill="#FEF3C7" />
          {/* Big golden owl eyes */}
          <circle cx="14.8" cy="16.8" r="2.5" fill="#FDE047" stroke="#78350F" strokeWidth="1" />
          <circle cx="21.2" cy="16.8" r="2.5" fill="#FDE047" stroke="#78350F" strokeWidth="1" />
          <circle cx="14.8" cy="16.8" r="1.2" fill="#1E1B4B" />
          <circle cx="21.2" cy="16.8" r="1.2" fill="#1E1B4B" />
          <circle cx="14.3" cy="16.3" r="0.45" fill="#FFFFFF" />
          <circle cx="20.7" cy="16.3" r="0.45" fill="#FFFFFF" />
          {/* Beak */}
          <path d="M16.6 19 L18 21.5 L19.4 19 Z" fill="#F59E0B" stroke="#B45309" strokeWidth="0.7" />
          {/* Belly speckles */}
          <path d="M15 24.5 Q18 23.2 21 24.5" fill="none" stroke="#FDE68A" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case 'dog':
      return (
        <svg viewBox="0 0 36 36" className={className}>
          <circle cx="18" cy="18" r="17" fill="#FFEDD5" stroke="#C2410C" strokeWidth="1.5" />
          {/* Floppy ears */}
          <ellipse cx="9.6" cy="18.2" rx="3.2" ry="6.2" transform="rotate(14 9.6 18.2)" fill="#78350F" />
          <ellipse cx="26.4" cy="18.2" rx="3.2" ry="6.2" transform="rotate(-14 26.4 18.2)" fill="#78350F" />
          {/* Puppy head */}
          <circle cx="18" cy="18.5" r="8" fill="#D97706" stroke="#92400E" strokeWidth="1.2" />
          {/* Cute cream muzzle & belly spot */}
          <ellipse cx="18" cy="22.5" rx="5.2" ry="3.8" fill="#FEF3C7" />
          {/* Happy tongue */}
          <path d="M16.8 24.5 Q18 27.6 19.2 24.5 Z" fill="#F43F5E" />
          {/* Eyes */}
          <circle cx="14.8" cy="16.8" r="1.4" fill="#2B241A" />
          <circle cx="21.2" cy="16.8" r="1.4" fill="#2B241A" />
          <circle cx="14.4" cy="16.3" r="0.5" fill="#FFFFFF" />
          <circle cx="20.8" cy="16.3" r="0.5" fill="#FFFFFF" />
          {/* Nose & smile */}
          <ellipse cx="18" cy="21" rx="2.1" ry="1.4" fill="#2B241A" />
          <path d="M15.8 23.5 Q18 25 20.2 23.5" fill="none" stroke="#78350F" strokeWidth="1.1" strokeLinecap="round" />
        </svg>
      );
    case 'goat':
      return (
        <svg viewBox="0 0 36 36" className={className}>
          <circle cx="18" cy="18" r="17" fill="#ECFCCB" stroke="#4D7C0F" strokeWidth="1.5" />
          {/* Curved horns */}
          <path d="M14 12.2 C12.5 8, 15 6.8, 16.2 10.5" fill="none" stroke="#92400E" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M22 12.2 C23.5 8, 21 6.8, 19.8 10.5" fill="none" stroke="#92400E" strokeWidth="2.1" strokeLinecap="round" />
          {/* Side ears */}
          <ellipse cx="9.6" cy="15.8" rx="3.5" ry="1.8" transform="rotate(-10 9.6 15.8)" fill="#E7E5E4" stroke="#78716C" strokeWidth="1" />
          <ellipse cx="26.4" cy="15.8" rx="3.5" ry="1.8" transform="rotate(10 26.4 15.8)" fill="#E7E5E4" stroke="#78716C" strokeWidth="1" />
          {/* Goat head */}
          <path d="M12 14.5 C12 10.8, 24 10.8, 24 14.5 L22.2 23.2 C21.5 25.8, 14.5 25.8, 13.8 23.2 Z" fill="#F5F5F4" stroke="#78716C" strokeWidth="1.2" />
          {/* Little billy beard */}
          <path d="M16 25 L18 29.2 L20 25 Z" fill="#D6D3D1" stroke="#78716C" strokeWidth="0.9" strokeLinejoin="round" />
          {/* Eyes & nose */}
          <circle cx="15" cy="17.2" r="1.25" fill="#2B241A" />
          <circle cx="21" cy="17.2" r="1.25" fill="#2B241A" />
          <path d="M16.5 21.8 L18 23 L19.5 21.8" fill="none" stroke="#78716C" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'pumpkin':
      return (
        <svg viewBox="0 0 36 36" className={className}>
          <circle cx="18" cy="18" r="17" fill="#FFEDD5" stroke="#EA580C" strokeWidth="1.5" />
          {/* Curly green stem */}
          <path d="M18 12 C18 8.5, 20.5 7.5, 22 8.8" fill="none" stroke="#15803D" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M15 11.5 Q12 9.5 13 13" fill="none" stroke="#4D9B45" strokeWidth="1.5" strokeLinecap="round" />
          {/* Pumpkin ribs */}
          <ellipse cx="13" cy="20.5" rx="5.2" ry="7.2" fill="#EA580C" stroke="#9A3412" strokeWidth="1" />
          <ellipse cx="23" cy="20.5" rx="5.2" ry="7.2" fill="#EA580C" stroke="#9A3412" strokeWidth="1" />
          <ellipse cx="18" cy="20.8" rx="5.6" ry="7.6" fill="#F97316" stroke="#9A3412" strokeWidth="1.1" />
          {/* Highlight */}
          <path d="M15.8 15.8 C15 18, 15 22, 16 24.5" fill="none" stroke="#FDBA74" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case 'carrot':
      return (
        <svg viewBox="0 0 36 36" className={className}>
          <circle cx="18" cy="18" r="17" fill="#DCFCE7" stroke="#15803D" strokeWidth="1.5" />
          {/* Leafy carrot greens */}
          <path d="M18 12 L14 6.8" stroke="#16A34A" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M18 12 L18 6" stroke="#22C55E" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M18 12 L22 6.8" stroke="#16A34A" strokeWidth="2.2" strokeLinecap="round" />
          {/* Plump orange carrot */}
          <path d="M13 14 C13 11.5, 23 11.5, 23 14 L19.2 28 C18.8 29.4, 17.2 29.4, 16.8 28 Z" fill="#F97316" stroke="#C2410C" strokeWidth="1.2" />
          {/* Carrot lines */}
          <path d="M14.5 16.5 H18.5 M16.5 20.5 H20.5 M16 24.2 H18.8" stroke="#FDBA74" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 36 36" className={className}>
          <circle cx="18" cy="18" r="17" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <ellipse key={deg} cx="18" cy="8.5" rx="3" ry="5.5" fill="#F59E0B" transform={`rotate(${deg} 18 18)`} />
          ))}
          <circle cx="18" cy="18" r="5.5" fill="#78350F" />
        </svg>
      );
  }
};

/** Cozy illustrated country farmhouse icon for returning straight back to the Fields */
export const FarmhouseIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    {/* Sunny meadow circle backdrop */}
    <circle cx="20" cy="20" r="18.5" fill="#EBF6E7" stroke="#82B378" strokeWidth="1.5" />
    {/* Green meadow ground */}
    <path d="M4 29.5 Q20 26.5 36 29.5 A18 18 0 0 1 4 29.5 Z" fill="#5D9B45" />
    {/* Chimney */}
    <rect x="26.5" y="10" width="4.2" height="8" rx="1" fill="#A83226" stroke="#6E1D15" strokeWidth="1.1" />
    {/* Farmhouse cream walls */}
    <rect x="10" y="18.5" width="20" height="12.5" rx="1.4" fill="#FFFDF7" stroke="#7A5A3A" strokeWidth="1.3" />
    {/* Red shingled gable roof */}
    <path
      d="M7 20 L20 9.5 L33 20 Z"
      fill="#C43B2B"
      stroke="#7C1F15"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    {/* Gable attic round window */}
    <circle cx="20" cy="15.8" r="2.2" fill="#FEF08A" stroke="#7C1F15" strokeWidth="1" />
    {/* Cozy front porch roof overhang */}
    <path d="M8.5 22.8 H31.5" stroke="#8C5A30" strokeWidth="1.8" strokeLinecap="round" />
    {/* Warm glowing windows */}
    <rect x="12" y="24.2" width="4.5" height="4.2" rx="0.8" fill="#FDE68A" stroke="#7A5A3A" strokeWidth="1" />
    <rect x="23.5" y="24.2" width="4.5" height="4.2" rx="0.8" fill="#FDE68A" stroke="#7A5A3A" strokeWidth="1" />
    {/* Welcoming wood front door */}
    <rect x="17.7" y="23.8" width="4.6" height="7.2" rx="1" fill="#8C5225" stroke="#5C3317" strokeWidth="1.1" />
    <circle cx="21" cy="27.6" r="0.65" fill="#FACC15" />
  </svg>
);

/** Friendly Barnyard Farm Assistant icon (no machines — smiling farmhand in straw hat & overalls) */
export const FarmhandIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <circle cx="20" cy="20" r="18.5" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
    {/* Straw Hat */}
    <ellipse cx="20" cy="14" rx="12" ry="3.2" fill="#FBBF24" stroke="#92400E" strokeWidth="1.2" />
    <path d="M13 13.5 C13.5 8.5, 26.5 8.5, 27 13.5 Z" fill="#FCD34D" stroke="#92400E" strokeWidth="1.2" />
    <path d="M13.5 12.6 H26.5" stroke="#B45309" strokeWidth="1.5" />
    {/* Smiling face */}
    <circle cx="20" cy="19.5" r="5.6" fill="#F5C79C" stroke="#8C5A30" strokeWidth="1.1" />
    <circle cx="18" cy="19" r="0.9" fill="#2B241A" />
    <circle cx="22" cy="19" r="0.9" fill="#2B241A" />
    <path d="M18.2 21.5 Q20 23.2 21.8 21.5" fill="none" stroke="#8C3F23" strokeWidth="1.2" strokeLinecap="round" />
    {/* Denim overalls */}
    <path d="M12.5 34 C12.5 27.5, 15.5 25.5, 20 25.5 C24.5 25.5, 27.5 27.5, 27.5 34 Z" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="1.2" />
    <rect x="16.2" y="25.5" width="7.6" height="8" rx="1.2" fill="#2563EB" stroke="#1E3A8A" strokeWidth="1.1" />
    <circle cx="17.4" cy="27.2" r="0.8" fill="#FACC15" />
    <circle cx="22.6" cy="27.2" r="0.8" fill="#FACC15" />
  </svg>
);

export const FarmWorkerIcon: React.FC<{ workerId: FarmWorkerId; className?: string }> = ({
  workerId,
  className = 'w-10 h-10',
}) => {
  const palette: Record<
    FarmWorkerId,
    { bg: string; ring: string; shirt: string; hat: string; badge: string }
  > = {
    field_hand: { bg: '#ECF8E9', ring: '#2D5A27', shirt: '#3B7A34', hat: '#F59E0B', badge: '#FEF3C7' },
    market_helper: { bg: '#FEF3C7', ring: '#B45309', shirt: '#D97706', hat: '#78350F', badge: '#FDE68A' },
    irrigation_tech: { bg: '#E0F2FE', ring: '#0284C7', shirt: '#0369A1', hat: '#38BDF8', badge: '#BAE6FD' },
    farm_vet: { bg: '#FEE2E2', ring: '#DC2626', shirt: '#FFFFFF', hat: '#EF4444', badge: '#FECACA' },
    shearer_farrier: { bg: '#F3E8FF', ring: '#7C3AED', shirt: '#6D28D9', hat: '#A78BFA', badge: '#DDD6FE' },
    equipment_operator: { bg: '#F1F5F9', ring: '#475569', shirt: '#334155', hat: '#EA580C', badge: '#CBD5E1' },
  };
  const p = palette[workerId];

  return (
    <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
      <circle cx="22" cy="22" r="20" fill={p.bg} stroke={p.ring} strokeWidth="1.8" />
      {/* Shoulders / Work Shirt */}
      <path
        d="M12.5 36.5 C12.5 29.5, 16.5 27.5, 22 27.5 C27.5 27.5, 31.5 29.5, 31.5 36.5 Z"
        fill={p.shirt}
        stroke={p.ring}
        strokeWidth="1.3"
      />
      {/* Head */}
      <circle cx="22" cy="20.5" r="6" fill="#F5C79C" stroke="#8C5A30" strokeWidth="1.2" />
      <circle cx="19.8" cy="19.8" r="0.9" fill="#2B241A" />
      <circle cx="24.2" cy="19.8" r="0.9" fill="#2B241A" />
      <path d="M20 22.5 Q22 24.3 24 22.5" fill="none" stroke="#8C3F23" strokeWidth="1.2" strokeLinecap="round" />

      {/* Role-specific Hat */}
      {workerId === 'field_hand' || workerId === 'shearer_farrier' ? (
        <>
          <ellipse cx="22" cy="14.8" rx="12.5" ry="3.2" fill={p.hat} stroke="#78350F" strokeWidth="1.2" />
          <path d="M14.5 14.3 C15 9.2, 29 9.2, 29.5 14.3 Z" fill={p.hat} stroke="#78350F" strokeWidth="1.2" />
        </>
      ) : (
        <>
          <path d="M15.5 15.2 C16 9.8, 28 9.8, 28.5 15.2 Z" fill={p.hat} stroke={p.ring} strokeWidth="1.2" />
          <path d="M15 15.2 H32" stroke={p.ring} strokeWidth="2.2" strokeLinecap="round" />
        </>
      )}

      {/* Role emblem at bottom-right */}
      <circle cx="33.5" cy="33.5" r="7" fill={p.badge} stroke={p.ring} strokeWidth="1.4" />
      {workerId === 'field_hand' && (
        <path d="M33.5 37 V30 M33.5 33.5 L31 31.5 M33.5 32 L36 30" stroke={p.ring} strokeWidth="1.5" strokeLinecap="round" />
      )}
      {workerId === 'market_helper' && (
        <rect x="30" y="30.5" width="7" height="5.8" rx="1" fill="#F59E0B" stroke="#78350F" strokeWidth="1.1" />
      )}
      {workerId === 'irrigation_tech' && (
        <path d="M33.5 29.5 C36 32.5, 36.5 35.5, 33.5 36.8 C30.5 35.5, 31 32.5, 33.5 29.5 Z" fill="#0284C7" />
      )}
      {workerId === 'farm_vet' && (
        <path d="M33.5 30.5 V36.5 M30.5 33.5 H36.5" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" />
      )}
      {workerId === 'shearer_farrier' && (
        <path d="M31 36 C30 31.5, 37 31.5, 36 36" stroke="#6D28D9" strokeWidth="2" strokeLinecap="round" fill="none" />
      )}
      {workerId === 'equipment_operator' && (
        <path d="M31 36 L36 31 M34.5 30.5 L36.5 32.5" stroke="#334155" strokeWidth="1.8" strokeLinecap="round" />
      )}
    </svg>
  );
};


