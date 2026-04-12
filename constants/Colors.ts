export const Colors = {
  primary: '#6C3CE1',
  primaryDark: '#5A2DC5',
  primaryLight: '#8B5CF6',
  primaryGlow: 'rgba(108, 60, 225, 0.35)',

  danger: '#FF4D4D',
  dangerGlow: 'rgba(255, 77, 77, 0.3)',
  safe: '#22C55E',
  safeGlow: 'rgba(34, 197, 94, 0.3)',
  amber: '#F59E0B',
  amberGlow: 'rgba(245, 158, 11, 0.3)',

  background: '#0F0F14',
  backgroundLight: '#15151E',
  card: '#1A1A24',
  cardBorder: '#2A2A3A',
  cardHighlight: '#22222E',

  textPrimary: '#F0F0F5',
  textSecondary: '#8888A0',
  textMuted: '#55556A',

  tabBar: '#101018',
  tabBarBorder: '#1E1E2A',

  overlay: 'rgba(0, 0, 0, 0.6)',
} as const;

export function getVerdictColor(verdict: 'scam' | 'uncertain' | 'safe') {
  switch (verdict) {
    case 'scam':
      return Colors.danger;
    case 'uncertain':
      return Colors.amber;
    case 'safe':
      return Colors.safe;
  }
}

export function getVerdictGlow(verdict: 'scam' | 'uncertain' | 'safe') {
  switch (verdict) {
    case 'scam':
      return Colors.dangerGlow;
    case 'uncertain':
      return Colors.amberGlow;
    case 'safe':
      return Colors.safeGlow;
  }
}

export function getScoreColor(score: number) {
  if (score <= 30) return Colors.safe;
  if (score <= 65) return Colors.amber;
  return Colors.danger;
}

export function getScoreGlow(score: number) {
  if (score <= 30) return Colors.safeGlow;
  if (score <= 65) return Colors.amberGlow;
  return Colors.dangerGlow;
}
