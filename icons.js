import React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';

// 24px outline icons with a 2px round stroke (Lucide shapes). Always paired with a word.
const Icon = ({ size = 24, color, strokeWidth = 2, children }) => (
  <Svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
    accessibilityElementsHidden
    importantForAccessibility="no"
  >
    {children}
  </Svg>
);

export const OverviewIcon = props => (
  <Icon {...props}>
    <Path d="M3 3v18h18M8 17v-5M13 17V7M18 17v-8" />
  </Icon>
);

export const HistoryIcon = props => (
  <Icon {...props}>
    <Path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l4 2" />
  </Icon>
);

export const RepeatIcon = props => (
  <Icon {...props}>
    <Path d="M17 2l4 4-4 4M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v1a4 4 0 0 1-4 4H3" />
  </Icon>
);

export const InfoIcon = props => (
  <Icon {...props}>
    <Circle cx="12" cy="12" r="9" />
    <Path d="M12 16v-4M12 8h.01" />
  </Icon>
);

export const CheckIcon = props => (
  <Icon {...props}>
    <Path d="M20 6L9 17l-5-5" />
  </Icon>
);

export const ChevronDownIcon = props => (
  <Icon {...props}>
    <Path d="M6 9l6 6 6-6" />
  </Icon>
);
