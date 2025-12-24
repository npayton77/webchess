'use client'

import { useState, useCallback, useEffect } from 'react'
import { Chess, Square, Move } from 'chess.js'
import ChessPiece from './ChessPiece'

interface ChessBoardProps {
  fen: string
  playerColor: 'w' | 'b'
  isMyTurn: boolean
  onMove: (from: string, to: string, promotion?: string) => void
  lastMove?: { from: string; to: string } | null
}

const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
const ranks = ['8', '7', '6', '5', '4', '3', '2', '1']

export default function ChessBoard({ fen, playerColor, isMyTurn, onMove, lastMove }: ChessBoardProps) {
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null)
  const [legalMoves, setLegalMoves] = useState<string[]>([])
  const [promotionSquare, setPromotionSquare] = useState<{ from: string; to: string } | null>(null)
  
  const chess = new Chess(fen)
  
  // Flip board for black player
  const displayFiles = playerColor === 'b' ? [...files].reverse() : files
  const displayRanks = playerColor === 'b' ? [...ranks].reverse() : ranks

  const handleSquareClick = useCallback((square: string) => {
    if (!isMyTurn) return

    const piece = chess.get(square as Square)
    
    // If clicking on own piece, select it
    if (piece && piece.color === playerColor) {
      setSelectedSquare(square)
      const moves = chess.moves({ square: square as Square, verbose: true })
      setLegalMoves(moves.map(m => m.to))
      return
    }
    
    // If a piece is selected and clicking on a legal move square
    if (selectedSquare && legalMoves.includes(square)) {
      const movingPiece = chess.get(selectedSquare as Square)
      
      // Check for pawn promotion
      if (movingPiece?.type === 'p') {
        const targetRank = square[1]
        if ((movingPiece.color === 'w' && targetRank === '8') ||
            (movingPiece.color === 'b' && targetRank === '1')) {
          setPromotionSquare({ from: selectedSquare, to: square })
          return
        }
      }
      
      onMove(selectedSquare, square)
      setSelectedSquare(null)
      setLegalMoves([])
      return
    }
    
    // Deselect
    setSelectedSquare(null)
    setLegalMoves([])
  }, [chess, isMyTurn, playerColor, selectedSquare, legalMoves, onMove])

  const handlePromotion = (piece: 'q' | 'r' | 'b' | 'n') => {
    if (promotionSquare) {
      onMove(promotionSquare.from, promotionSquare.to, piece)
      setPromotionSquare(null)
      setSelectedSquare(null)
      setLegalMoves([])
    }
  }

  const isLastMoveSquare = (square: string) => {
    return lastMove && (lastMove.from === square || lastMove.to === square)
  }

  return (
    <div className="relative">
      {/* Board */}
      <div 
        className="grid grid-cols-8 rounded-lg overflow-hidden shadow-2xl animate-pulse-glow"
        style={{ 
          width: 'min(90vw, 560px)', 
          height: 'min(90vw, 560px)',
        }}
      >
        {displayRanks.map((rank, rankIndex) =>
          displayFiles.map((file, fileIndex) => {
            const square = `${file}${rank}`
            const isLight = (rankIndex + fileIndex) % 2 === 0
            const piece = chess.get(square as Square)
            const isSelected = selectedSquare === square
            const isLegalMove = legalMoves.includes(square)
            const hasPiece = piece !== null
            const isLastMove = isLastMoveSquare(square)
            
            // Check if king is in check
            const isKingInCheck = chess.isCheck() && 
              piece?.type === 'k' && 
              piece?.color === chess.turn()

            return (
              <div
                key={square}
                onClick={() => handleSquareClick(square)}
                className={`
                  board-square relative aspect-square flex items-center justify-center cursor-pointer
                  transition-all duration-150
                  ${isLight ? 'bg-board-light' : 'bg-board-dark'}
                  ${isSelected ? 'bg-board-selected' : ''}
                  ${isLastMove ? (isLight ? 'bg-[#cdd26a]' : 'bg-[#aaa23a]') : ''}
                  ${isLegalMove && !hasPiece ? 'can-move' : ''}
                  ${isLegalMove && hasPiece ? 'can-capture' : ''}
                  ${isKingInCheck ? 'bg-red-500/70' : ''}
                  hover:brightness-110
                `}
              >
                {piece && (
                  <div className="animate-piece-move">
                    <ChessPiece
                      type={piece.type}
                      color={piece.color}
                      size={Math.min(window?.innerWidth * 0.9 / 8, 70) || 70}
                    />
                  </div>
                )}
                
                {/* Coordinate labels */}
                {fileIndex === 0 && (
                  <span className={`absolute left-1 top-0.5 text-xs font-medium ${isLight ? 'text-board-dark' : 'text-board-light'}`}>
                    {rank}
                  </span>
                )}
                {rankIndex === 7 && (
                  <span className={`absolute right-1 bottom-0 text-xs font-medium ${isLight ? 'text-board-dark' : 'text-board-light'}`}>
                    {file}
                  </span>
                )}
              </div>
            )
          })
        )}
      </div>

      {/* Promotion Modal */}
      {promotionSquare && (
        <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-lg backdrop-blur-sm">
          <div className="bg-wood-800 p-4 rounded-xl shadow-2xl">
            <p className="text-wood-200 text-sm mb-3 text-center">Choose promotion:</p>
            <div className="flex gap-2">
              {(['q', 'r', 'b', 'n'] as const).map((piece) => (
                <button
                  key={piece}
                  onClick={() => handlePromotion(piece)}
                  className="w-14 h-14 bg-wood-700 hover:bg-wood-600 rounded-lg flex items-center justify-center transition-colors"
                >
                  <ChessPiece type={piece} color={playerColor} size={40} />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

