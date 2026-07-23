interface NewGameButtonProps {
  onNewGame: () => void
}

export function NewGameButton({ onNewGame }: NewGameButtonProps) {
  return (
    <button type="button" className="new-game-btn" onClick={onNewGame}>
      新开一局
    </button>
  )
}
