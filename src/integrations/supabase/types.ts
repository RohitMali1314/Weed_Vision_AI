export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      device_signing_config: {
        Row: {
          created_at: string
          id: number
          secret: string
        }
        Insert: {
          created_at?: string
          id?: number
          secret?: string
        }
        Update: {
          created_at?: string
          id?: number
          secret?: string
        }
        Relationships: []
      }
      farm_records: {
        Row: {
          amount: number
          category: string
          created_at: string
          crop_name: string
          device_id: string
          id: string
          note: string | null
          record_date: string
          record_type: string
        }
        Insert: {
          amount?: number
          category: string
          created_at?: string
          crop_name: string
          device_id: string
          id?: string
          note?: string | null
          record_date?: string
          record_type?: string
        }
        Update: {
          amount?: number
          category?: string
          created_at?: string
          crop_name?: string
          device_id?: string
          id?: string
          note?: string | null
          record_date?: string
          record_type?: string
        }
        Relationships: []
      }
      feedback: {
        Row: {
          content: string
          created_at: string
          id: string
          type: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          type: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          type?: string
        }
        Relationships: []
      }
      market_prices: {
        Row: {
          created_at: string
          crop_name: string
          crop_name_hi: string | null
          crop_name_mr: string | null
          id: string
          market: string
          max_price: number
          min_price: number
          modal_price: number
          price_date: string
          state: string
          unit: string
        }
        Insert: {
          created_at?: string
          crop_name: string
          crop_name_hi?: string | null
          crop_name_mr?: string | null
          id?: string
          market: string
          max_price: number
          min_price: number
          modal_price: number
          price_date?: string
          state?: string
          unit?: string
        }
        Update: {
          created_at?: string
          crop_name?: string
          crop_name_hi?: string | null
          crop_name_mr?: string | null
          id?: string
          market?: string
          max_price?: number
          min_price?: number
          modal_price?: number
          price_date?: string
          state?: string
          unit?: string
        }
        Relationships: []
      }
      scan_history: {
        Row: {
          avg_confidence: number | null
          created_at: string
          detection_count: number
          detections: Json
          device_id: string
          fertilizers: Json | null
          id: string
          image_preview: string | null
          result_image_url: string | null
        }
        Insert: {
          avg_confidence?: number | null
          created_at?: string
          detection_count?: number
          detections?: Json
          device_id: string
          fertilizers?: Json | null
          id?: string
          image_preview?: string | null
          result_image_url?: string | null
        }
        Update: {
          avg_confidence?: number | null
          created_at?: string
          detection_count?: number
          detections?: Json
          device_id?: string
          fertilizers?: Json | null
          id?: string
          image_preview?: string | null
          result_image_url?: string | null
        }
        Relationships: []
      }
      spray_schedules: {
        Row: {
          created_at: string
          crop_name: string
          device_id: string
          id: string
          next_spray_date: string
          product_name: string
          quantity: string
          spray_date: string
          spray_type: string
        }
        Insert: {
          created_at?: string
          crop_name: string
          device_id: string
          id?: string
          next_spray_date: string
          product_name: string
          quantity: string
          spray_date: string
          spray_type: string
        }
        Update: {
          created_at?: string
          crop_name?: string
          device_id?: string
          id?: string
          next_spray_date?: string
          product_name?: string
          quantity?: string
          spray_date?: string
          spray_type?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      refresh_market_prices: { Args: never; Returns: undefined }
      request_device_id: { Args: never; Returns: string }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
