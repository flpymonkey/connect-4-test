export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type GameStatus = 'waiting' | 'active' | 'finished';

export type GameRow = {
  id: string;
  join_code: string;
  status: GameStatus;
  player1_id: string;
  player2_id: string | null;
  current_turn: number;
  board: number[];
  winner_id: string | null;
  winner_slot: number | null;
  winning_cells: number[];
  next_game_id: string | null;
  created_at: string;
  updated_at: string;
};

export type ProfileRow = {
  id: string;
  display_name: string;
  is_guest: boolean;
  created_at: string;
  updated_at: string;
};

export type GameMoveRow = {
  id: number;
  game_id: string;
  player_id: string;
  player_slot: number;
  col: number;
  row: number;
  move_number: number;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: {
          id: string;
          display_name: string;
          is_guest?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          display_name?: string;
          is_guest?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      games: {
        Row: GameRow;
        Insert: {
          id?: string;
          join_code: string;
          status?: GameStatus;
          player1_id: string;
          player2_id?: string | null;
          current_turn?: number;
          board?: number[];
          winner_id?: string | null;
          winner_slot?: number | null;
          winning_cells?: number[];
          next_game_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          join_code?: string;
          status?: GameStatus;
          player1_id?: string;
          player2_id?: string | null;
          current_turn?: number;
          board?: number[];
          winner_id?: string | null;
          winner_slot?: number | null;
          winning_cells?: number[];
          next_game_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      game_moves: {
        Row: GameMoveRow;
        Insert: {
          game_id: string;
          player_id: string;
          player_slot: number;
          col: number;
          row: number;
          move_number: number;
          created_at?: string;
        };
        Update: {
          game_id?: string;
          player_id?: string;
          player_slot?: number;
          col?: number;
          row?: number;
          move_number?: number;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      create_game: {
        Args: Record<PropertyKey, never>;
        Returns: GameRow;
      };
      join_game: {
        Args: {
          p_join_code: string;
        };
        Returns: GameRow;
      };
      make_move: {
        Args: {
          p_game_id: string;
          p_col: number;
        };
        Returns: GameRow;
      };
      rematch_game: {
        Args: {
          p_game_id: string;
        };
        Returns: GameRow;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
