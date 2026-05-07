// Design tokens — Mercury × Ramp hybrid with Indigo Ink accent

export const LIGHT = {
  // Surfaces
  bg: '#FAFAF7',
  bgRaised: '#FFFFFF',
  bgInset: '#F4F2EC',
  bgInverse: '#0F1115',

  // Text
  ink: '#0F1115',
  inkSoft: '#5C5A55',
  inkMuted: '#9A968D',
  inkInverse: '#FAFAF7',

  // Borders
  border: '#ECEAE3',
  borderStrong: '#D7D3C8',
  borderInverse: '#2A2D33',

  // Brand — Indigo Ink
  accent: '#1E2A78',
  accentSoft: '#E1E5F2',
  accentInk: '#1E2A78',

  // Status (desaturated, elegant)
  success: '#2D6A4F',
  successSoft: '#DFEBE3',
  warning: '#9C6B16',
  warningSoft: '#F2E8D2',
  danger: '#9B2C2C',
  dangerSoft: '#F2DBDB',

  // Misc
  shadow: 'rgba(15, 17, 21, 0.04)',
  shadowStrong: 'rgba(15, 17, 21, 0.08)',
}

export const DARK = {
  bg: '#0B0C0F',
  bgRaised: '#15171C',
  bgInset: '#1A1C22',
  bgInverse: '#FAFAF7',

  ink: '#F0EEE8',
  inkSoft: '#A8A59E',
  inkMuted: '#6E6B65',
  inkInverse: '#0F1115',

  border: '#23252B',
  borderStrong: '#33363D',
  borderInverse: '#ECEAE3',

  accent: '#7B89E0',
  accentSoft: '#1E2342',
  accentInk: '#B8C2EE',

  success: '#5FA37A',
  successSoft: '#1A2A22',
  warning: '#D89B4A',
  warningSoft: '#2D2519',
  danger: '#D26565',
  dangerSoft: '#2A1A1A',

  shadow: 'rgba(0, 0, 0, 0.3)',
  shadowStrong: 'rgba(0, 0, 0, 0.5)',
}

// Classification colors — independent of theme, but slightly muted for dark mode
export const CLASS_COLORS = {
  light: {
    Prime: '#2D6A4F',
    Standard: '#52946F',
    Extended: '#9C6B16',
    Watch: '#B8651F',
    Disputed: '#A87A2C',
    Impaired: '#9B2C2C',
    Loss: '#7A1F2B',
    Terminated: '#5E4B7B',
  },
  dark: {
    Prime: '#5FA37A',
    Standard: '#7BB594',
    Extended: '#D89B4A',
    Watch: '#E08850',
    Disputed: '#D4A050',
    Impaired: '#D26565',
    Loss: '#B85060',
    Terminated: '#9080B0',
  },
}

export const CLASS_BG = {
  light: {
    Prime: '#DFEBE3',
    Standard: '#E5EDE7',
    Extended: '#F2E8D2',
    Watch: '#F5E5D8',
    Disputed: '#F0E5CE',
    Impaired: '#F2DBDB',
    Loss: '#EAD0D2',
    Terminated: '#E5DEED',
  },
  dark: {
    Prime: '#1A2A22',
    Standard: '#1F2924',
    Extended: '#2D2519',
    Watch: '#2D211B',
    Disputed: '#2A2218',
    Impaired: '#2A1A1A',
    Loss: '#251618',
    Terminated: '#221E2C',
  },
}
