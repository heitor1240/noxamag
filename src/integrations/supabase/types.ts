export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: '13.0.5';
  };
  public: {
    Tables: {
      analytics_events: {
        Row: {
          company_id: string;
          created_at: string;
          device_type: string | null;
          event_type: string;
          id: string;
        };
        Insert: {
          company_id: string;
          created_at?: string;
          device_type?: string | null;
          event_type: string;
          id?: string;
        };
        Update: {
          company_id?: string;
          created_at?: string;
          device_type?: string | null;
          event_type?: string;
          id?: string;
        };
        Relationships: [];
      };
      companies: {
        Row: {
          address: string | null;
          business_hours: Json | null;
          cities: string[] | null;
          city: string | null;
          contact_email: string | null;
          cover_url: string | null;
          created_at: string;
          description: string | null;
          display_order: number | null;
          gallery_items: Json;
          google_rating: number | null;
          google_rating_updated_at: string | null;
          google_review_count: number | null;
          google_review_url: string | null;
          id: string;
          image_url: string | null;
          is_24h: boolean | null;
          is_active: boolean | null;
          keywords: string[] | null;
          latitude: number | null;
          logo_url: string | null;
          longitude: number | null;
          owner_id: string | null;
          plan_type: string;
          profile_settings: Json;
          rating: number;
          rejection_reason: string | null;
          review_status: string;
          segment: string;
          slug: string;
          social_media: Json | null;
          subcategories: string[] | null;
          subcategory: string | null;
          subtitle: string | null;
          title: string;
          updated_at: string;
          website_url: string | null;
          whatsapp_number: string;
        };
        Insert: {
          address?: string | null;
          business_hours?: Json | null;
          cities?: string[] | null;
          city?: string | null;
          created_at?: string;
          contact_email?: string | null;
          description?: string | null;
          display_order?: number | null;
          gallery_items?: Json;
          google_rating?: number | null;
          google_rating_updated_at?: string | null;
          google_review_count?: number | null;
          google_review_url?: string | null;
          id?: string;
          image_url?: string | null;
          is_24h?: boolean | null;
          is_active?: boolean | null;
          keywords?: string[] | null;
          latitude?: number | null;
          logo_url?: string | null;
          longitude?: number | null;
          owner_id?: string | null;
          plan_type?: string;
          profile_settings?: Json;
          rating?: number;
          rejection_reason?: string | null;
          review_status?: string;
          segment: string;
          slug: string;
          social_media?: Json | null;
          subcategories?: string[] | null;
          subcategory?: string | null;
          subtitle?: string | null;
          title: string;
          updated_at?: string;
          website_url?: string | null;
          whatsapp_number: string;
        };
        Update: {
          address?: string | null;
          business_hours?: Json | null;
          cities?: string[] | null;
          city?: string | null;
          created_at?: string;
          contact_email?: string | null;
          description?: string | null;
          display_order?: number | null;
          gallery_items?: Json;
          google_rating?: number | null;
          google_rating_updated_at?: string | null;
          google_review_count?: number | null;
          google_review_url?: string | null;
          id?: string;
          image_url?: string | null;
          is_24h?: boolean | null;
          is_active?: boolean | null;
          keywords?: string[] | null;
          latitude?: number | null;
          logo_url?: string | null;
          longitude?: number | null;
          owner_id?: string | null;
          plan_type?: string;
          profile_settings?: Json;
          rating?: number;
          rejection_reason?: string | null;
          review_status?: string;
          segment?: string;
          slug?: string;
          social_media?: Json | null;
          subcategories?: string[] | null;
          subcategory?: string | null;
          subtitle?: string | null;
          title?: string;
          updated_at?: string;
          website_url?: string | null;
          whatsapp_number?: string;
        };
        Relationships: [];
      };
      company_access: {
        Row: {
          company_id: string;
          created_at: string;
          email: string;
        };
        Insert: {
          company_id: string;
          created_at?: string;
          email: string;
        };
        Update: {
          company_id?: string;
          created_at?: string;
          email?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'company_access_company_id_fkey';
            columns: ['company_id'];
            isOneToOne: true;
            referencedRelation: 'companies';
            referencedColumns: ['id'];
          },
        ];
      };
      company_faqs: {
        Row: {
          answer: string;
          company_id: string;
          created_at: string;
          display_order: number;
          id: string;
          is_active: boolean;
          question: string;
          updated_at: string;
        };
        Insert: {
          answer: string;
          company_id: string;
          created_at?: string;
          display_order?: number;
          id?: string;
          is_active?: boolean;
          question: string;
          updated_at?: string;
        };
        Update: {
          answer?: string;
          company_id?: string;
          created_at?: string;
          display_order?: number;
          id?: string;
          is_active?: boolean;
          question?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'company_faqs_company_id_fkey';
            columns: ['company_id'];
            isOneToOne: false;
            referencedRelation: 'companies';
            referencedColumns: ['id'];
          },
        ];
      };
      company_products: {
        Row: {
          company_id: string;
          created_at: string;
          description: string;
          id: string;
          image_url: string | null;
          is_active: boolean;
          name: string;
          price: number | null;
          updated_at: string;
        };
        Insert: {
          company_id: string;
          created_at?: string;
          description?: string;
          id?: string;
          image_url?: string | null;
          is_active?: boolean;
          name: string;
          price?: number | null;
          updated_at?: string;
        };
        Update: {
          company_id?: string;
          created_at?: string;
          description?: string;
          id?: string;
          image_url?: string | null;
          is_active?: boolean;
          name?: string;
          price?: number | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'company_products_company_id_fkey';
            columns: ['company_id'];
            isOneToOne: false;
            referencedRelation: 'companies';
            referencedColumns: ['id'];
          },
        ];
      };
      company_subscriptions: {
        Row: {
          asaas_customer_id: string | null;
          asaas_payment_link_id: string | null;
          asaas_subscription_id: string | null;
          billing_type: string;
          cancel_at_period_end: boolean;
          canceled_at: string | null;
          checkout_expires_at: string | null;
          checkout_url: string | null;
          company_id: string;
          created_at: string;
          current_period_end: string | null;
          current_period_start: string | null;
          external_reference: string;
          grace_until: string | null;
          id: string;
          last_payment_at: string | null;
          last_payment_id: string | null;
          last_payment_status: string | null;
          next_due_date: string | null;
          provider: string;
          status: string;
          updated_at: string;
          value: number;
        };
        Insert: {
          asaas_customer_id?: string | null;
          asaas_payment_link_id?: string | null;
          asaas_subscription_id?: string | null;
          billing_type?: string;
          cancel_at_period_end?: boolean;
          canceled_at?: string | null;
          checkout_expires_at?: string | null;
          checkout_url?: string | null;
          company_id: string;
          created_at?: string;
          current_period_end?: string | null;
          current_period_start?: string | null;
          external_reference: string;
          grace_until?: string | null;
          id?: string;
          last_payment_at?: string | null;
          last_payment_id?: string | null;
          last_payment_status?: string | null;
          next_due_date?: string | null;
          provider?: string;
          status?: string;
          updated_at?: string;
          value?: number;
        };
        Update: {
          asaas_customer_id?: string | null;
          asaas_payment_link_id?: string | null;
          asaas_subscription_id?: string | null;
          billing_type?: string;
          cancel_at_period_end?: boolean;
          canceled_at?: string | null;
          checkout_expires_at?: string | null;
          checkout_url?: string | null;
          company_id?: string;
          created_at?: string;
          current_period_end?: string | null;
          current_period_start?: string | null;
          external_reference?: string;
          grace_until?: string | null;
          id?: string;
          last_payment_at?: string | null;
          last_payment_id?: string | null;
          last_payment_status?: string | null;
          next_due_date?: string | null;
          provider?: string;
          status?: string;
          updated_at?: string;
          value?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'company_subscriptions_company_id_fkey';
            columns: ['company_id'];
            isOneToOne: false;
            referencedRelation: 'companies';
            referencedColumns: ['id'];
          },
        ];
      };
      payment_events: {
        Row: {
          asaas_payment_id: string | null;
          asaas_subscription_id: string | null;
          company_id: string | null;
          company_subscription_id: string | null;
          created_at: string;
          event_id: string;
          event_type: string;
          id: string;
          processed_at: string;
          provider: string;
          summary: Json;
        };
        Insert: {
          asaas_payment_id?: string | null;
          asaas_subscription_id?: string | null;
          company_id?: string | null;
          company_subscription_id?: string | null;
          created_at?: string;
          event_id: string;
          event_type: string;
          id?: string;
          processed_at?: string;
          provider?: string;
          summary?: Json;
        };
        Update: {
          asaas_payment_id?: string | null;
          asaas_subscription_id?: string | null;
          company_id?: string | null;
          company_subscription_id?: string | null;
          created_at?: string;
          event_id?: string;
          event_type?: string;
          id?: string;
          processed_at?: string;
          provider?: string;
          summary?: Json;
        };
        Relationships: [];
      };
      favorites: {
        Row: {
          company_id: string;
          created_at: string;
          id: string;
          user_id: string;
        };
        Insert: {
          company_id: string;
          created_at?: string;
          id?: string;
          user_id: string;
        };
        Update: {
          company_id?: string;
          created_at?: string;
          id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'favorites_company_id_fkey';
            columns: ['company_id'];
            isOneToOne: false;
            referencedRelation: 'companies';
            referencedColumns: ['id'];
          },
        ];
      };
      user_roles: {
        Row: {
          created_at: string;
          id: string;
          role: Database['public']['Enums']['app_role'];
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          role: Database['public']['Enums']['app_role'];
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          role?: Database['public']['Enums']['app_role'];
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      has_role: {
        Args: {
          _role: Database['public']['Enums']['app_role'];
          _user_id: string;
        };
        Returns: boolean;
      };
    };
    Enums: {
      app_role: 'admin' | 'user';
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema['Tables']
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema['Tables']
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema['Enums']
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema['CompositeTypes']
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      app_role: ['admin', 'user'],
    },
  },
} as const;
