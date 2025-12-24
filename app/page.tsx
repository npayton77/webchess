'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

function generateGameCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return code
}

export default function Home() {
  const router = useRouter()
  const [playerName, setPlayerName] = useState('')
  const [joinCode, setJoinCode] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const [isJoining, setIsJoining] = useState(false)
  const [error, setError] = useState('')

  const createGame = async () => {
    if (!playerName.trim()) {
      setError('Please enter your name')
      return
    }

    setIsCreating(true)
    setError('')

    const gameCode = generateGameCode()

    const { error: dbError } = await supabase
      .from('chess_games')
      .insert({
        game_code: gameCode,
        white_player_name: playerName.trim(),
        status: 'waiting'
      })

    if (dbError) {
      setError('Failed to create game. Please try again.')
      setIsCreating(false)
      return
    }

    localStorage.setItem('playerName', playerName.trim())
    localStorage.setItem(`game_${gameCode}_color`, 'white')
    router.push(`/game/${gameCode}`)
  }

  const joinGame = async () => {
    if (!playerName.trim()) {
      setError('Please enter your name')
      return
    }
    if (!joinCode.trim()) {
      setError('Please enter a game code')
      return
    }

    setIsJoining(true)
    setError('')

    const code = joinCode.trim().toUpperCase()

    const { data: game, error: fetchError } = await supabase
      .from('chess_games')
      .select('*')
      .eq('game_code', code)
      .single()

    if (fetchError || !game) {
      setError('Game not found. Check your code and try again.')
      setIsJoining(false)
      return
    }

    if (game.status !== 'waiting') {
      setError('This game has already started or finished.')
      setIsJoining(false)
      return
    }

    const { error: updateError } = await supabase
      .from('chess_games')
      .update({
        black_player_name: playerName.trim(),
        status: 'active'
      })
      .eq('id', game.id)

    if (updateError) {
      setError('Failed to join game. Please try again.')
      setIsJoining(false)
      return
    }

    localStorage.setItem('playerName', playerName.trim())
    localStorage.setItem(`game_${code}_color`, 'black')
    router.push(`/game/${code}`)
  }

  return (
    <main className="min-h-screen pattern-bg flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-12 animate-fade-in">
          <div className="inline-flex items-center gap-3 mb-4">
            <span className="text-5xl">♔</span>
            <h1 className="font-display text-5xl font-bold text-white tracking-tight">
              Chess Together
            </h1>
            <span className="text-5xl">♚</span>
          </div>
          <p className="text-wood-300 text-lg">
            Play chess with family & friends, anywhere
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-gradient-to-br from-wood-800/90 to-wood-900/90 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-wood-700/30 animate-slide-up">
          {/* Name Input */}
          <div className="mb-8">
            <label className="block text-wood-300 text-sm font-medium mb-2">
              Your Name
            </label>
            <input
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="Enter your name..."
              className="w-full px-4 py-3 bg-wood-900/50 border border-wood-600/30 rounded-xl text-white placeholder-wood-500 focus:outline-none focus:ring-2 focus:ring-wood-400/50 focus:border-transparent transition-all"
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-3 bg-red-500/20 border border-red-500/30 rounded-xl text-red-300 text-sm text-center">
              {error}
            </div>
          )}

          {/* Create Game Section */}
          <div className="mb-6">
            <button
              onClick={createGame}
              disabled={isCreating || isJoining}
              className="w-full py-4 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white font-semibold rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-amber-500/25 flex items-center justify-center gap-2"
            >
              {isCreating ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Creating...
                </span>
              ) : (
                <>
                  <span className="text-xl">♟</span>
                  Create New Game
                </>
              )}
            </button>
            <p className="text-wood-400 text-sm text-center mt-2">
              Start a new game and share the code
            </p>
          </div>

          {/* Divider */}
          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-wood-600/30"></div>
            </div>
            <div className="relative flex justify-center">
              <span className="px-4 bg-wood-800 text-wood-400 text-sm">or</span>
            </div>
          </div>

          {/* Join Game Section */}
          <div>
            <label className="block text-wood-300 text-sm font-medium mb-2">
              Game Code
            </label>
            <div className="flex gap-3">
              <input
                type="text"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="ABC123"
                maxLength={6}
                className="flex-1 px-4 py-3 bg-wood-900/50 border border-wood-600/30 rounded-xl text-white placeholder-wood-500 focus:outline-none focus:ring-2 focus:ring-wood-400/50 focus:border-transparent transition-all font-mono text-lg tracking-widest text-center uppercase"
              />
              <button
                onClick={joinGame}
                disabled={isCreating || isJoining}
                className="px-6 py-3 bg-wood-600 hover:bg-wood-500 text-white font-semibold rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isJoining ? (
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                ) : (
                  'Join'
                )}
              </button>
            </div>
            <p className="text-wood-400 text-sm text-center mt-2">
              Enter a code to join an existing game
            </p>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-wood-500 text-sm mt-8 animate-fade-in">
          Made with ♥ for family game nights
        </p>
      </div>
    </main>
  )
}

