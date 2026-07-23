import { getPiece, sameSquare, type Board, type Square } from '../engine'
import { pieceLabel } from './pieceLabels'

interface BoardViewProps {
  board: Board
  selected: Square | null
  legalTargets: Square[]
  onSquareClick: (square: Square) => void
  disabled?: boolean
}

export function BoardView({
  board,
  selected,
  legalTargets,
  onSquareClick,
  disabled,
}: BoardViewProps) {
  // Render rank 9 (black) at top → rank 0 (red) at bottom
  const ranks = [9, 8, 7, 6, 5, 4, 3, 2, 1, 0]
  const files = [0, 1, 2, 3, 4, 5, 6, 7, 8]

  return (
    <div className={`board ${disabled ? 'board-disabled' : ''}`} role="grid" aria-label="中国象棋棋盘">
      <div className="board-river" aria-hidden="true">
        <span>楚 河</span>
        <span>汉 界</span>
      </div>
      {ranks.map((rank) => (
        <div className="board-rank" role="row" key={rank}>
          {files.map((file) => {
            const square = { file, rank }
            const piece = getPiece(board, square)
            const isSelected = selected && sameSquare(selected, square)
            const isLegal = legalTargets.some((t) => sameSquare(t, square))
            const isPalace =
              file >= 3 &&
              file <= 5 &&
              ((rank >= 0 && rank <= 2) || (rank >= 7 && rank <= 9))

            return (
              <button
                type="button"
                role="gridcell"
                key={`${file}-${rank}`}
                className={[
                  'square',
                  isPalace ? 'palace' : '',
                  isSelected ? 'selected' : '',
                  isLegal ? 'legal' : '',
                  rank === 4 ? 'above-river' : '',
                  rank === 5 ? 'below-river' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => onSquareClick(square)}
                disabled={disabled}
                aria-label={
                  piece
                    ? `${piece.side === 'red' ? '红' : '黑'}${pieceLabel(piece.side, piece.type)} ${file},${rank}`
                    : `空位 ${file},${rank}`
                }
              >
                {piece ? (
                  <span className={`piece piece-${piece.side}`}>
                    {pieceLabel(piece.side, piece.type)}
                  </span>
                ) : isLegal ? (
                  <span className="legal-dot" />
                ) : null}
              </button>
            )
          })}
        </div>
      ))}
    </div>
  )
}
