import { BoardView } from './ui/Board'
import { NewGameButton } from './ui/NewGameButton'
import { StatusBar } from './ui/StatusBar'
import { useGame } from './ui/useGame'
import './App.css'

function App() {
  const { state, selected, legalTargets, selectOrMove, newGame } = useGame()

  return (
    <div className="app">
      <header className="app-header">
        <h1>中国象棋</h1>
        <p className="subtitle">本地双人 · 标准规则 MVP</p>
      </header>
      <StatusBar
        sideToMove={state.sideToMove}
        inCheck={state.inCheck}
        status={state.status}
        winner={state.winner}
      />
      <BoardView
        board={state.board}
        selected={selected}
        legalTargets={legalTargets}
        onSquareClick={selectOrMove}
        disabled={state.status !== 'playing'}
      />
      <div className="controls">
        <NewGameButton onNewGame={() => newGame(true)} />
      </div>
    </div>
  )
}

export default App
