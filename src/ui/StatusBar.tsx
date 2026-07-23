import type { Side } from '../engine'

interface StatusBarProps {
  sideToMove: Side
  inCheck: boolean
  status: 'playing' | 'checkmate' | 'stalemate'
  winner?: Side
}

function sideName(side: Side): string {
  return side === 'red' ? '红方' : '黑方'
}

export function StatusBar({ sideToMove, inCheck, status, winner }: StatusBarProps) {
  let message: string
  if (status === 'checkmate' && winner) {
    message = `将死 — ${sideName(winner)}获胜`
  } else if (status === 'stalemate' && winner) {
    message = `困毙 — ${sideName(winner)}获胜`
  } else if (inCheck) {
    message = `将军！轮到${sideName(sideToMove)}`
  } else {
    message = `轮到${sideName(sideToMove)}`
  }

  return (
    <div className={`status-bar status-${status}`} role="status" aria-live="polite">
      {message}
    </div>
  )
}
