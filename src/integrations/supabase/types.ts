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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      admin_preferences: {
        Row: {
          hidden_tips: string[]
          tutorial_completed: boolean
          tutorial_hidden: boolean
          tutorial_step: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          hidden_tips?: string[]
          tutorial_completed?: boolean
          tutorial_hidden?: boolean
          tutorial_step?: number
          user_id: string
        }
        Update: {
          hidden_tips?: string[]
          tutorial_completed?: boolean
          tutorial_hidden?: boolean
          tutorial_step?: number
          user_id?: string
        }
        Relationships: []
      }
      bank_accounts: {
        Row: {
          account_type: string
          bank: string
          created_at: string
          details: string
          id: string
          initial_balance: number
          nickname: string
        }
        ComputedFields: never
        Insert: {
          account_type?: string
          bank?: string
          created_at?: string
          details?: string
          id?: string
          initial_balance?: number
          nickname: string
        }
        Update: {
          account_type?: string
          bank?: string
          created_at?: string
          details?: string
          id?: string
          initial_balance?: number
          nickname?: string
        }
        Relationships: []
      }
      bank_connections: {
        Row: {
          created_at: string
          external_id: string | null
          id: string
          last_error: string | null
          last_synced_at: string | null
          provider: string
          revoked_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          external_id?: string | null
          id?: string
          last_error?: string | null
          last_synced_at?: string | null
          provider?: string
          revoked_at?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          external_id?: string | null
          id?: string
          last_error?: string | null
          last_synced_at?: string | null
          provider?: string
          revoked_at?: string | null
          status?: string
        }
        Relationships: []
      }
      business_operations: {
        Row: {
          auto_print: boolean
          id: number
          pix_city: string
          pix_enabled: boolean
          pix_key: string
          pix_name: string
          print_copies: number
          print_method: string
          print_width: number
          visits_reset_at: string | null
          visits_reset_by: string | null
        }
        ComputedFields: never
        Insert: {
          auto_print?: boolean
          id?: number
          pix_city?: string
          pix_enabled?: boolean
          pix_key?: string
          pix_name?: string
          print_copies?: number
          print_method?: string
          print_width?: number
          visits_reset_at?: string | null
          visits_reset_by?: string | null
        }
        Update: {
          auto_print?: boolean
          id?: number
          pix_city?: string
          pix_enabled?: boolean
          pix_key?: string
          pix_name?: string
          print_copies?: number
          print_method?: string
          print_width?: number
          visits_reset_at?: string | null
          visits_reset_by?: string | null
        }
        Relationships: []
      }
      categories: {
        Row: {
          id: string
          name: string
          position: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          name: string
          position?: number
        }
        Update: {
          id?: string
          name?: string
          position?: number
        }
        Relationships: []
      }
      contract_template: {
        Row: {
          body: string
          id: number
        }
        ComputedFields: never
        Insert: {
          body: string
          id?: number
        }
        Update: {
          body?: string
          id?: number
        }
        Relationships: []
      }
      customers: {
        Row: {
          address: string
          created_at: string
          email: string
          loyalty_active: boolean
          marketing_opt_in: boolean
          name: string
          phone: string
          reward_percent: number
          stamps: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address?: string
          created_at?: string
          email?: string
          loyalty_active?: boolean
          marketing_opt_in?: boolean
          name?: string
          phone?: string
          reward_percent?: number
          stamps?: number
          user_id: string
        }
        Update: {
          address?: string
          created_at?: string
          email?: string
          loyalty_active?: boolean
          marketing_opt_in?: boolean
          name?: string
          phone?: string
          reward_percent?: number
          stamps?: number
          user_id?: string
        }
        Relationships: []
      }
      finance_categories: {
        Row: {
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          name: string
        }
        Update: {
          id?: string
          name?: string
        }
        Relationships: []
      }
      finance_entries: {
        Row: {
          account_id: string | null
          amount: number
          category_id: string | null
          created_at: string
          created_by: string | null
          date: string
          direction: string
          id: string
          import_key: string | null
          notes: string
          order_id: string | null
          partner_contract_id: string | null
          provider: string | null
          provider_transaction_id: string | null
          voided: boolean
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          amount: number
          category_id?: string | null
          created_at?: string
          created_by?: string | null
          date?: string
          direction: string
          id?: string
          import_key?: string | null
          notes?: string
          order_id?: string | null
          partner_contract_id?: string | null
          provider?: string | null
          provider_transaction_id?: string | null
          voided?: boolean
        }
        Update: {
          account_id?: string | null
          amount?: number
          category_id?: string | null
          created_at?: string
          created_by?: string | null
          date?: string
          direction?: string
          id?: string
          import_key?: string | null
          notes?: string
          order_id?: string | null
          partner_contract_id?: string | null
          provider?: string | null
          provider_transaction_id?: string | null
          voided?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "finance_entries_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "bank_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "finance_entries_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "finance_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "finance_entries_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "finance_entries_partner_contract_id_fkey"
            columns: ["partner_contract_id"]
            isOneToOne: false
            referencedRelation: "partner_contracts"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          address: string
          created_at: string
          customer_id: string | null
          customer_name: string
          discount: number
          email: string
          fulfillment: string
          id: string
          items: NonNullable<Json>
          notes: string
          number: number
          payment_account_id: string | null
          payment_method: string
          payment_status: string
          phone: string
          request_key: string
          status: string
          total: number
        }
        ComputedFields: never
        Insert: {
          address?: string
          created_at?: string
          customer_id?: string | null
          customer_name: string
          discount?: number
          email?: string
          fulfillment: string
          id?: string
          items: NonNullable<Json>
          notes?: string
          number?: never
          payment_account_id?: string | null
          payment_method?: string
          payment_status?: string
          phone: string
          request_key: string
          status?: string
          total: number
        }
        Update: {
          address?: string
          created_at?: string
          customer_id?: string | null
          customer_name?: string
          discount?: number
          email?: string
          fulfillment?: string
          id?: string
          items?: NonNullable<Json>
          notes?: string
          number?: never
          payment_account_id?: string | null
          payment_method?: string
          payment_status?: string
          phone?: string
          request_key?: string
          status?: string
          total?: number
        }
        Relationships: [
          {
            foreignKeyName: "orders_payment_account_id_fkey"
            columns: ["payment_account_id"]
            isOneToOne: false
            referencedRelation: "bank_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_clicks: {
        Row: {
          created_at: string
          id: string
          partner_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          partner_id: string
        }
        Update: {
          created_at?: string
          id?: string
          partner_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "partner_clicks_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_contracts: {
        Row: {
          accepted_at: string | null
          activated_at: string | null
          amount: number
          created_at: string
          id: string
          months: number
          partner_id: string
          plan_name: string
          signature: string | null
          snapshot: string
          status: string
          token: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          activated_at?: string | null
          amount: number
          created_at?: string
          id?: string
          months: number
          partner_id: string
          plan_name: string
          signature?: string | null
          snapshot: string
          status?: string
          token?: string
        }
        Update: {
          accepted_at?: string | null
          activated_at?: string | null
          amount?: number
          created_at?: string
          id?: string
          months?: number
          partner_id?: string
          plan_name?: string
          signature?: string | null
          snapshot?: string
          status?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "partner_contracts_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_public_updates: {
        Row: {
          changed_at: string
          id: number
        }
        ComputedFields: never
        Insert: {
          changed_at?: string
          id: number
        }
        Update: {
          changed_at?: string
          id?: number
        }
        Relationships: []
      }
      partners: {
        Row: {
          banner_url: string
          city: string
          created_at: string
          deleted: boolean
          display_name: string
          document: string
          email: string
          ends_at: string | null
          facebook: string
          id: string
          instagram: string
          legal_name: string
          logo_url: string
          months: number
          payment_status: string
          person_type: string
          phone: string
          plan_id: string | null
          presentation: string
          publication_disabled: boolean
          responsible: string
          starts_at: string | null
          status: string
          target_url: string
          tiktok: string
          website: string
          youtube: string
        }
        ComputedFields: never
        Insert: {
          banner_url?: string
          city?: string
          created_at?: string
          deleted?: boolean
          display_name?: string
          document: string
          email: string
          ends_at?: string | null
          facebook?: string
          id?: string
          instagram?: string
          legal_name: string
          logo_url?: string
          months?: number
          payment_status?: string
          person_type: string
          phone?: string
          plan_id?: string | null
          presentation?: string
          publication_disabled?: boolean
          responsible?: string
          starts_at?: string | null
          status?: string
          target_url?: string
          tiktok?: string
          website?: string
          youtube?: string
        }
        Update: {
          banner_url?: string
          city?: string
          created_at?: string
          deleted?: boolean
          display_name?: string
          document?: string
          email?: string
          ends_at?: string | null
          facebook?: string
          id?: string
          instagram?: string
          legal_name?: string
          logo_url?: string
          months?: number
          payment_status?: string
          person_type?: string
          phone?: string
          plan_id?: string | null
          presentation?: string
          publication_disabled?: boolean
          responsible?: string
          starts_at?: string | null
          status?: string
          target_url?: string
          tiktok?: string
          website?: string
          youtube?: string
        }
        Relationships: [
          {
            foreignKeyName: "partners_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "partnership_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      partnership_plans: {
        Row: {
          discount_3: number
          discount_6: number
          id: string
          monthly_price: number
          name: string
          requires_payment: boolean
        }
        ComputedFields: never
        Insert: {
          discount_3?: number
          discount_6?: number
          id?: string
          monthly_price: number
          name: string
          requires_payment?: boolean
        }
        Update: {
          discount_3?: number
          discount_6?: number
          id?: string
          monthly_price?: number
          name?: string
          requires_payment?: boolean
        }
        Relationships: []
      }
      payment_events: {
        Row: {
          admin_id: string
          created_at: string
          id: string
          new_status: string
          old_status: string
          order_id: string
        }
        ComputedFields: never
        Insert: {
          admin_id: string
          created_at?: string
          id?: string
          new_status: string
          old_status: string
          order_id: string
        }
        Update: {
          admin_id?: string
          created_at?: string
          id?: string
          new_status?: string
          old_status?: string
          order_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_events_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_reports: {
        Row: {
          created_at: string
          id: string
          order_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          order_id: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          order_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_reports_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          available: boolean
          category_id: string | null
          description: string
          discount_percent: number
          featured: boolean
          id: string
          image_url: string
          name: string
          position: number
          price: number
        }
        ComputedFields: never
        Insert: {
          available?: boolean
          category_id?: string | null
          description?: string
          discount_percent?: number
          featured?: boolean
          id?: string
          image_url?: string
          name: string
          position?: number
          price: number
        }
        Update: {
          available?: boolean
          category_id?: string | null
          description?: string
          discount_percent?: number
          featured?: boolean
          id?: string
          image_url?: string
          name?: string
          position?: number
          price?: number
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      promotions: {
        Row: {
          active: boolean
          button_text: string
          created_at: string
          description: string
          destination: string
          ends_at: string
          frequency: string
          id: string
          image_url: string
          offer: string
          placement: string
          position: number
          starts_at: string
          text_position: string
          title: string
          tone: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          button_text?: string
          created_at?: string
          description?: string
          destination?: string
          ends_at: string
          frequency?: string
          id?: string
          image_url?: string
          offer?: string
          placement?: string
          position?: number
          starts_at?: string
          text_position?: string
          title?: string
          tone?: string
        }
        Update: {
          active?: boolean
          button_text?: string
          created_at?: string
          description?: string
          destination?: string
          ends_at?: string
          frequency?: string
          id?: string
          image_url?: string
          offer?: string
          placement?: string
          position?: number
          starts_at?: string
          text_position?: string
          title?: string
          tone?: string
        }
        Relationships: []
      }
      provider_payments: {
        Row: {
          amount: number
          attempt: number
          cancelled_at: string | null
          confirmed_at: string | null
          created_at: string
          currency: string
          external_id: string | null
          id: string
          order_id: string
          provider: string
          status: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          attempt?: number
          cancelled_at?: string | null
          confirmed_at?: string | null
          created_at?: string
          currency?: string
          external_id?: string | null
          id?: string
          order_id: string
          provider: string
          status?: string
        }
        Update: {
          amount?: number
          attempt?: number
          cancelled_at?: string | null
          confirmed_at?: string | null
          created_at?: string
          currency?: string
          external_id?: string | null
          id?: string
          order_id?: string
          provider?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "provider_payments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      settings: {
        Row: {
          about_image: string
          about_text: string
          about_title: string
          address: string
          cnpj: string
          email: string
          feed_embed: string
          feed_links: string
          hours: string
          id: number
          logo_url: string
          name: string
          show_partners: boolean
          tagline: string
          theme: string
          whatsapp: string
        }
        ComputedFields: never
        Insert: {
          about_image?: string
          about_text?: string
          about_title?: string
          address?: string
          cnpj?: string
          email?: string
          feed_embed?: string
          feed_links?: string
          hours?: string
          id?: number
          logo_url?: string
          name?: string
          show_partners?: boolean
          tagline?: string
          theme?: string
          whatsapp?: string
        }
        Update: {
          about_image?: string
          about_text?: string
          about_title?: string
          address?: string
          cnpj?: string
          email?: string
          feed_embed?: string
          feed_links?: string
          hours?: string
          id?: number
          logo_url?: string
          name?: string
          show_partners?: boolean
          tagline?: string
          theme?: string
          whatsapp?: string
        }
        Relationships: []
      }
      slides: {
        Row: {
          active: boolean
          id: string
          image_url: string
          link: string
          position: number
          subtitle: string
          title: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          id?: string
          image_url: string
          link?: string
          position?: number
          subtitle?: string
          title?: string
        }
        Update: {
          active?: boolean
          id?: string
          image_url?: string
          link?: string
          position?: number
          subtitle?: string
          title?: string
        }
        Relationships: []
      }
      socials: {
        Row: {
          id: string
          network: string
          position: number
          url: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          network: string
          position?: number
          url: string
        }
        Update: {
          id?: string
          network?: string
          position?: number
          url?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      visits: {
        Row: {
          created_at: string
          id: string
          session_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          session_id: string
        }
        Update: {
          created_at?: string
          id?: string
          session_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_partner_contract: {
        Args: { _accept: boolean; _signature: string; _token: string }
        Returns: undefined
      }
      activate_partner: {
        Args: { _account_id: string; _contract_id: string }
        Returns: undefined
      }
      approve_partner: { Args: { _partner_id: string }; Returns: undefined }
      change_order_payment: {
        Args: { _account_id?: string; _order_id: string; _status: string }
        Returns: undefined
      }
      create_partner_contract: {
        Args: { _partner_id: string }
        Returns: string
      }
      dashboard_stats: { Args: { _days?: number }; Returns: Json }
      get_partner_contract: { Args: { _token: string }; Returns: Json }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      place_order: {
        Args: {
          _address: string
          _customer_name: string
          _fulfillment: string
          _items: Json
          _notes: string
          _phone: string
          _request_key: string
        }
        Returns: Json
      }
      public_partner_list: { Args: Record<PropertyKey, never>; Returns: Json }
      public_pix_config: { Args: Record<PropertyKey, never>; Returns: Json }
      record_partner_click: {
        Args: { _partner_id: string }
        Returns: undefined
      }
      record_visit: { Args: { _session_id: string }; Returns: undefined }
      reset_visit_count: { Args: Record<PropertyKey, never>; Returns: string }
    }
    Enums: {
      app_role: "admin"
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
      app_role: ["admin"],
    },
  },
} as const
