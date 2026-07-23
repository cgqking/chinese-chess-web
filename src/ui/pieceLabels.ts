const RED_LABELS: Record<string, string> = {
  king: '帅',
  advisor: '仕',
  elephant: '相',
  horse: '马',
  chariot: '车',
  cannon: '炮',
  soldier: '兵',
}

const BLACK_LABELS: Record<string, string> = {
  king: '将',
  advisor: '士',
  elephant: '象',
  horse: '马',
  chariot: '车',
  cannon: '炮',
  soldier: '卒',
}

export function pieceLabel(side: 'red' | 'black', type: string): string {
  return side === 'red' ? RED_LABELS[type] ?? type : BLACK_LABELS[type] ?? type
}
