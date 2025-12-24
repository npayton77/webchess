import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://ojqowggfgytilugbicop.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9qcW93Z2dmZ3l0aWx1Z2JpY29wIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDUwMzM2ODQsImV4cCI6MjA2MDYwOTY4NH0.v1kvU4pO-ZS8iLet3pigYQesTPU0Oc3szDAYrxFVbJw'

export const supabase = createClient(supabaseUrl, supabaseKey)

export type ChessGame = {
  id: string
  game_code: string
  white_player_name: string | null
  black_player_name: string | null
  fen: string
  moves: string[]
  status: 'waiting' | 'active' | 'checkmate' | 'stalemate' | 'draw' | 'resigned'
  turn: 'w' | 'b'
  winner: 'white' | 'black' | 'draw' | null
  last_move_at: string | null
  created_at: string
  updated_at: string
}

