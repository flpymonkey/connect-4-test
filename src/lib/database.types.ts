export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: '17.2';
  };
  public: {
    Tables: {
      game_moves: {
        Row: {
          col: number;
          created_at: string;
          game_id: string;
          id: number;
          move_number: number;
          player_id: string;
          player_slot: number;
          row: number;
        };
        Insert: {
          col: number;
          created_at?: string;
          game_id: string;
          id?: never;
          move_number: number;
          player_id: string;
          player_slot: number;
          row: number;
        };
        Update: {
          col?: number;
          created_at?: string;
          game_id?: string;
          id?: never;
          move_number?: number;
          player_id?: string;
          player_slot?: number;
          row?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'game_moves_game_id_fkey';
            columns: ['game_id'];
            isOneToOne: false;
            referencedRelation: 'games';
            referencedColumns: ['id'];
          },
        ];
      };
      games: {
        Row: {
          board: number[];
          created_at: string;
          current_turn: number;
          id: string;
          join_code: string;
          next_game_id: string | null;
          player1_id: string;
          player2_id: string | null;
          status: string;
          updated_at: string;
          winner_id: string | null;
          winner_slot: number | null;
          winning_cells: number[];
        };
        Insert: {
          board?: number[];
          created_at?: string;
          current_turn?: number;
          id?: string;
          join_code: string;
          next_game_id?: string | null;
          player1_id: string;
          player2_id?: string | null;
          status?: string;
          updated_at?: string;
          winner_id?: string | null;
          winner_slot?: number | null;
          winning_cells?: number[];
        };
        Update: {
          board?: number[];
          created_at?: string;
          current_turn?: number;
          id?: string;
          join_code?: string;
          next_game_id?: string | null;
          player1_id?: string;
          player2_id?: string | null;
          status?: string;
          updated_at?: string;
          winner_id?: string | null;
          winner_slot?: number | null;
          winning_cells?: number[];
        };
        Relationships: [
          {
            foreignKeyName: 'games_next_game_id_fkey';
            columns: ['next_game_id'];
            isOneToOne: false;
            referencedRelation: 'games';
            referencedColumns: ['id'];
          },
        ];
      };
      profiles: {
        Row: {
          created_at: string;
          display_name: string;
          id: string;
          is_guest: boolean;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          display_name: string;
          id: string;
          is_guest?: boolean;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          display_name?: string;
          id?: string;
          is_guest?: boolean;
          updated_at?: string;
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
        Returns: Database['public']['Tables']['games']['Row'];
      };
      join_game: {
        Args: { p_join_code: string };
        Returns: Database['public']['Tables']['games']['Row'];
      };
      make_move: {
        Args: { p_col: number; p_game_id: string };
        Returns: Database['public']['Tables']['games']['Row'];
      };
      rematch_game: {
        Args: { p_game_id: string };
        Returns: Database['public']['Tables']['games']['Row'];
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

export type GameRow = Database['public']['Tables']['games']['Row'];
export type ProfileRow = Database['public']['Tables']['profiles']['Row'];
export type GameMoveRow = Database['public']['Tables']['game_moves']['Row'];
