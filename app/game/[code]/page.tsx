'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Chess } from 'chess.js'
import { supabase, ChessGame } from '@/lib/supabase'
import ChessBoard from '@/components/ChessBoard'

export default function GamePage() {
  const params = useParams()
  const router = useRouter()
  const gameCode = params.code as string
  
  const [game, setGame] = useState<ChessGame | null>(null)
  const [playerColor, setPlayerColor] = useState<'w' | 'b' | null>(null)
  const [playerName, setPlayerName] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  // Load initial game data
  useEffect(() => {
    const loadGame = async () => {
      const { data, error } = await supabase
        .from('chess_games')
        .select('*')
        .eq('game_code', gameCode)
        .single()

      if (error || !data) {
        setError('Game not found')
        setLoading(false)
        return
      }

      setGame(data as ChessGame)
      setLoading(false)

      // Get player color from localStorage
      const storedColor = localStorage.getItem(`game_${gameCode}_color`)
      if (storedColor === 'white') setPlayerColor('w')
      else if (storedColor === 'black') setPlayerColor('b')
      
      // Get player name
      const name = localStorage.getItem('playerName')
      if (name) setPlayerName(name)
    }

    loadGame()
  }, [gameCode])

  // Set up real-time subscription
  useEffect(() => {
    const channel = supabase
      .channel(`game_${gameCode}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'chess_games',
          filter: `game_code=eq.${gameCode}`
        },
        (payload) => {
          setGame(payload.new as ChessGame)
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [gameCode])

  const makeMove = useCallback(async (from: string, to: string, promotion?: string) => {
    if (!game || !playerColor) return

    const chess = new Chess(game.fen)
    
    try {
      const move = chess.move({ from, to, promotion })
      if (!move) return

      const newFen = chess.fen()
      const newMoves = [...game.moves, move.san]
      
      let status: ChessGame['status'] = 'active'
      let winner: ChessGame['winner'] = null
      
      if (chess.isCheckmate()) {
        status = 'checkmate'
        winner = playerColor === 'w' ? 'white' : 'black'
      } else if (chess.isStalemate()) {
        status = 'stalemate'
        winner = 'draw'
      } else if (chess.isDraw()) {
        status = 'draw'
        winner = 'draw'
      }

      await supabase
        .from('chess_games')
        .update({
          fen: newFen,
          moves: newMoves,
          turn: chess.turn(),
          status,
          winner,
          last_move_at: new Date().toISOString()
        })
        .eq('id', game.id)
    } catch (e) {
      console.error('Invalid move:', e)
    }
  }, [game, playerColor])

  const copyGameCode = () => {
    navigator.clipboard.writeText(gameCode)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const resign = async () => {
    if (!game || !playerColor) return
    
    await supabase
      .from('chess_games')
      .update({
        status: 'resigned',
        winner: playerColor === 'w' ? 'black' : 'white'
      })
      .eq('id', game.id)
  }

  const newGame = () => {
    router.push('/')
  }

  if (loading) {
    return (
      <main className="min-h-screen pattern-bg flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin text-6xl mb-4">♔</div>
          <p className="text-wood-300 text-lg">Loading game...</p>
        </div>
      </main>
    )
  }

  if (error) {
    return (
      <main className="min-h-screen pattern-bg flex items-center justify-center p-4">
        <div className="text-center">
          <p className="text-red-400 text-xl mb-4">{error}</p>
          <button
            onClick={() => router.push('/')}
            className="px-6 py-3 bg-wood-600 hover:bg-wood-500 text-white rounded-xl transition-colors"
          >
            Go Home
          </button>
        </div>
      </main>
    )
  }

  if (!game) return null

  const chess = new Chess(game.fen)
  const isMyTurn = playerColor === game.turn
  const isGameOver = ['checkmate', 'stalemate', 'draw', 'resigned'].includes(game.status)
  const isWaiting = game.status === 'waiting'

  const lastMoveIdx = game.moves.length - 1
  let lastMove: { from: string; to: string } | null = null
  if (lastMoveIdx >= 0) {
    try {
      const tempChess = new Chess()
      for (let i = 0; i < game.moves.length; i++) {
        const move = tempChess.move(game.moves[i])
        if (i === lastMoveIdx && move) {
          lastMove = { from: move.from, to: move.to }
        }
      }
    } catch {}
  }

  const getStatusMessage = () => {
    if (isWaiting) return 'Waiting for opponent...'
    if (game.status === 'checkmate') {
      return `Checkmate! ${game.winner === 'white' ? '⚪' : '⚫'} ${game.winner === 'white' ? game.white_player_name : game.black_player_name} wins!`
    }
    if (game.status === 'stalemate') return 'Stalemate! It\'s a draw.'
    if (game.status === 'draw') return 'Draw!'
    if (game.status === 'resigned') {
      return `${game.winner === 'white' ? game.white_player_name : game.black_player_name} wins by resignation!`
    }
    if (chess.isCheck()) return isMyTurn ? 'Check! Your move' : 'Check!'
    return isMyTurn ? 'Your turn!' : 'Waiting for opponent...'
  }

  return (
    <main className="min-h-screen pattern-bg flex flex-col items-center justify-center p-4 gap-6">
      {/* Header */}
      <div className="text-center animate-fade-in">
        <h1 className="font-display text-3xl font-bold text-white mb-2">Chess Together</h1>
        
        {/* Game Code */}
        <div className="flex items-center justify-center gap-2">
          <span className="text-wood-400 text-sm">Game Code:</span>
          <button
            onClick={copyGameCode}
            className="font-mono text-lg tracking-widest text-amber-400 hover:text-amber-300 transition-colors flex items-center gap-2"
          >
            {gameCode}
            {copied ? (
              <span className="text-green-400 text-sm">✓</span>
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Players */}
      <div className="flex items-center gap-8 animate-slide-up">
        {/* White Player */}
        <div className={`flex items-center gap-2 px-4 py-2 rounded-xl ${game.turn === 'w' && !isGameOver ? 'bg-white/10 ring-2 ring-white/30' : 'bg-white/5'}`}>
          <span className="text-2xl">♔</span>
          <div>
            <p className="text-white font-medium">{game.white_player_name || 'Waiting...'}</p>
            <p className="text-wood-400 text-xs">White</p>
          </div>
        </div>
        
        <span className="text-wood-500 font-bold">vs</span>
        
        {/* Black Player */}
        <div className={`flex items-center gap-2 px-4 py-2 rounded-xl ${game.turn === 'b' && !isGameOver ? 'bg-white/10 ring-2 ring-white/30' : 'bg-white/5'}`}>
          <span className="text-2xl">♚</span>
          <div>
            <p className="text-white font-medium">{game.black_player_name || 'Waiting...'}</p>
            <p className="text-wood-400 text-xs">Black</p>
          </div>
        </div>
      </div>

      {/* Status Message */}
      <div className={`px-6 py-3 rounded-xl text-center animate-fade-in ${
        isGameOver 
          ? 'bg-amber-500/20 text-amber-300' 
          : isMyTurn 
            ? 'bg-green-500/20 text-green-300' 
            : 'bg-wood-700/50 text-wood-300'
      }`}>
        <p className="font-medium">{getStatusMessage()}</p>
      </div>

      {/* Chess Board */}
      {playerColor && (
        <ChessBoard
          fen={game.fen}
          playerColor={playerColor}
          isMyTurn={isMyTurn && !isGameOver && !isWaiting}
          onMove={makeMove}
          lastMove={lastMove}
        />
      )}

      {/* Spectator Mode */}
      {!playerColor && (
        <div className="text-center">
          <p className="text-wood-400 mb-4">You are spectating this game</p>
          <ChessBoard
            fen={game.fen}
            playerColor="w"
            isMyTurn={false}
            onMove={() => {}}
            lastMove={lastMove}
          />
        </div>
      )}

      {/* Move History */}
      {game.moves.length > 0 && (
        <div className="bg-wood-800/50 rounded-xl p-4 max-w-md w-full animate-slide-up">
          <h3 className="text-wood-300 text-sm font-medium mb-2">Move History</h3>
          <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
            {game.moves.map((move, i) => (
              <span key={i} className="text-wood-400 text-sm">
                {i % 2 === 0 && <span className="text-wood-500 mr-1">{Math.floor(i / 2) + 1}.</span>}
                <span className={i === game.moves.length - 1 ? 'text-amber-400 font-medium' : ''}>
                  {move}
                </span>
                {' '}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3 animate-slide-up">
        {!isGameOver && !isWaiting && playerColor && (
          <button
            onClick={resign}
            className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded-lg transition-colors text-sm"
          >
            Resign
          </button>
        )}
        <button
          onClick={newGame}
          className="px-4 py-2 bg-wood-600 hover:bg-wood-500 text-white rounded-lg transition-colors text-sm"
        >
          {isGameOver ? 'Play Again' : 'New Game'}
        </button>
      </div>
    </main>
  )
}

