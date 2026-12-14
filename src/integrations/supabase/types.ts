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
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      activity_logs: {
        Row: {
          action: string
          actor_email: string | null
          actor_id: string | null
          created_at: string
          details: NonNullable<Json>
          entity_id: string | null
          entity_type: string
          id: string
          summary: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_email?: string | null
          actor_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          entity_id?: string | null
          entity_type: string
          id?: string
          summary: string
        }
        Update: {
          action?: string
          actor_email?: string | null
          actor_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          entity_id?: string | null
          entity_type?: string
          id?: string
          summary?: string
        }
        Relationships: []
      }
      journal_attachments: {
        Row: {
          created_at: string
          entry_id: string
          file_name: string
          file_path: string
          file_size: number
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entry_id: string
          file_name: string
          file_path: string
          file_size: number
          id?: string
        }
        Update: {
          created_at?: string
          entry_id?: string
          file_name?: string
          file_path?: string
          file_size?: number
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "journal_attachments_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      journal_entries: {
        Row: {
          author_id: string
          body: string
          car: string | null
          category: string
          created_at: string
          id: string
          slug: string
          summary: string | null
          thumbnail_path: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          body?: string
          car?: string | null
          category?: string
          created_at?: string
          id?: string
          slug: string
          summary?: string | null
          thumbnail_path?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          body?: string
          car?: string | null
          category?: string
          created_at?: string
          id?: string
          slug?: string
          summary?: string | null
          thumbnail_path?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      kits: {
        Row: {
          available: boolean
          created_at: string
          currency: string
          description: string
          fitment: string
          id: string
          is_published: boolean
          price_cents: number | null
          thumbnail_path: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          available?: boolean
          created_at?: string
          currency?: string
          description?: string
          fitment?: string
          id?: string
          is_published?: boolean
          price_cents?: number | null
          thumbnail_path?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          available?: boolean
          created_at?: string
          currency?: string
          description?: string
          fitment?: string
          id?: string
          is_published?: boolean
          price_cents?: number | null
          thumbnail_path?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          accent_color: string
          also_in_shop: NonNullable<Json>
          contact_address: string
          contact_email: string
          contact_hours: string
          contact_phone: string
          cta_button_label: string
          cta_title: string
          default_theme: string
          footer_text: string
          hero_path: string | null
          home_description: string
          home_eyebrow: string
          home_title: string
          id: boolean
          info_categories: NonNullable<Json>
          logo_path: string | null
          page_content: NonNullable<Json>
          primary_cta_label: string
          secondary_cta_label: string
          services: NonNullable<Json>
          site_name: string
          tagline: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accent_color?: string
          also_in_shop?: NonNullable<Json>
          contact_address?: string
          contact_email?: string
          contact_hours?: string
          contact_phone?: string
          cta_button_label?: string
          cta_title?: string
          default_theme?: string
          footer_text?: string
          hero_path?: string | null
          home_description?: string
          home_eyebrow?: string
          home_title?: string
          id?: boolean
          info_categories?: NonNullable<Json>
          logo_path?: string | null
          page_content?: NonNullable<Json>
          primary_cta_label?: string
          secondary_cta_label?: string
          services?: NonNullable<Json>
          site_name?: string
          tagline?: string
          updated_at?: string
        }
        Update: {
          accent_color?: string
          also_in_shop?: NonNullable<Json>
          contact_address?: string
          contact_email?: string
          contact_hours?: string
          contact_phone?: string
          cta_button_label?: string
          cta_title?: string
          default_theme?: string
          footer_text?: string
          hero_path?: string | null
          home_description?: string
          home_eyebrow?: string
          home_title?: string
          id?: boolean
          info_categories?: NonNullable<Json>
          logo_path?: string | null
          page_content?: NonNullable<Json>
          primary_cta_label?: string
          secondary_cta_label?: string
          services?: NonNullable<Json>
          site_name?: string
          tagline?: string
          updated_at?: string
        }
        Relationships: []
      }
      top_admin_identity: {
        Row: {
          id: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: boolean
          user_id: string
        }
        Update: {
          id?: boolean
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_top_admin: { Args: { _user_id: string }; Returns: boolean }
      write_activity_log: {
        Args: {
          _action: string
          _actor_id: string
          _details: Json
          _entity_id: string
          _entity_type: string
          _summary: string
        }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "author" | "activity_viewer"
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
    Enums: {
      app_role: ["admin", "author", "activity_viewer"],
    },
  },
} as const
