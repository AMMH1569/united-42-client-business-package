export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15";
  };
  public: {
    Tables: {
      addresses: {
        Row: {
          address_line1: string;
          address_line2: string | null;
          city: string;
          country: string | null;
          created_at: string | null;
          full_name: string;
          id: string;
          is_default: boolean | null;
          label: string | null;
          latitude: number | null;
          longitude: number | null;
          phone: string;
          postal_code: string | null;
          state: string | null;
          user_id: string;
        };
        Insert: {
          address_line1: string;
          address_line2?: string | null;
          city: string;
          country?: string | null;
          created_at?: string | null;
          full_name: string;
          id?: string;
          is_default?: boolean | null;
          label?: string | null;
          latitude?: number | null;
          longitude?: number | null;
          phone: string;
          postal_code?: string | null;
          state?: string | null;
          user_id: string;
        };
        Update: {
          address_line1?: string;
          address_line2?: string | null;
          city?: string;
          country?: string | null;
          created_at?: string | null;
          full_name?: string;
          id?: string;
          is_default?: boolean | null;
          label?: string | null;
          latitude?: number | null;
          longitude?: number | null;
          phone?: string;
          postal_code?: string | null;
          state?: string | null;
          user_id?: string;
        };
        Relationships: [];
      };
      admin_settings: {
        Row: {
          key: string;
          updated_at: string;
          updated_by: string | null;
          value: Json | null;
        };
        Insert: {
          key: string;
          updated_at?: string;
          updated_by?: string | null;
          value?: Json | null;
        };
        Update: {
          key?: string;
          updated_at?: string;
          updated_by?: string | null;
          value?: Json | null;
        };
        Relationships: [];
      };
      admin_login_attempts: {
        Row: {
          attempted_at: string;
          id: string;
          ip_hash: string;
        };
        Insert: {
          attempted_at?: string;
          id?: string;
          ip_hash: string;
        };
        Update: {
          attempted_at?: string;
          id?: string;
          ip_hash?: string;
        };
        Relationships: [];
      };
      ai_conversations: {
        Row: {
          created_at: string | null;
          id: string;
          metadata: Json | null;
          session_id: string | null;
          user_id: string | null;
        };
        Insert: {
          created_at?: string | null;
          id?: string;
          metadata?: Json | null;
          session_id?: string | null;
          user_id?: string | null;
        };
        Update: {
          created_at?: string | null;
          id?: string;
          metadata?: Json | null;
          session_id?: string | null;
          user_id?: string | null;
        };
        Relationships: [];
      };
      ai_knowledge: {
        Row: {
          content: string;
          created_at: string | null;
          created_by: string | null;
          id: string;
          is_published: boolean | null;
          metadata: Json | null;
          title: string;
          type: Database["public"]["Enums"]["knowledge_type"];
          updated_at: string | null;
        };
        Insert: {
          content: string;
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          is_published?: boolean | null;
          metadata?: Json | null;
          title: string;
          type?: Database["public"]["Enums"]["knowledge_type"];
          updated_at?: string | null;
        };
        Update: {
          content?: string;
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          is_published?: boolean | null;
          metadata?: Json | null;
          title?: string;
          type?: Database["public"]["Enums"]["knowledge_type"];
          updated_at?: string | null;
        };
        Relationships: [];
      };
      ai_messages: {
        Row: {
          content: string;
          conversation_id: string | null;
          created_at: string | null;
          id: string;
          role: string;
        };
        Insert: {
          content: string;
          conversation_id?: string | null;
          created_at?: string | null;
          id?: string;
          role: string;
        };
        Update: {
          content?: string;
          conversation_id?: string | null;
          created_at?: string | null;
          id?: string;
          role?: string;
        };
        Relationships: [
          {
            foreignKeyName: "ai_messages_conversation_id_fkey";
            columns: ["conversation_id"];
            isOneToOne: false;
            referencedRelation: "ai_conversations";
            referencedColumns: ["id"];
          },
        ];
      };
      article_categories: {
        Row: {
          created_at: string | null;
          description: string | null;
          id: string;
          name: string;
          slug: string;
        };
        Insert: {
          created_at?: string | null;
          description?: string | null;
          id?: string;
          name: string;
          slug: string;
        };
        Update: {
          created_at?: string | null;
          description?: string | null;
          id?: string;
          name?: string;
          slug?: string;
        };
        Relationships: [];
      };
      articles: {
        Row: {
          article_type: string | null;
          author_id: string | null;
          author_name: string | null;
          category_id: string | null;
          content: string | null;
          created_at: string | null;
          excerpt: string | null;
          featured_image: string | null;
          id: string;
          keywords: string[] | null;
          published: boolean | null;
          published_at: string | null;
          seo_description: string | null;
          seo_title: string | null;
          slug: string;
          title: string;
          updated_at: string | null;
        };
        Insert: {
          article_type?: string | null;
          author_id?: string | null;
          author_name?: string | null;
          category_id?: string | null;
          content?: string | null;
          created_at?: string | null;
          excerpt?: string | null;
          featured_image?: string | null;
          id?: string;
          keywords?: string[] | null;
          published?: boolean | null;
          published_at?: string | null;
          seo_description?: string | null;
          seo_title?: string | null;
          slug: string;
          title: string;
          updated_at?: string | null;
        };
        Update: {
          article_type?: string | null;
          author_id?: string | null;
          author_name?: string | null;
          category_id?: string | null;
          content?: string | null;
          created_at?: string | null;
          excerpt?: string | null;
          featured_image?: string | null;
          id?: string;
          keywords?: string[] | null;
          published?: boolean | null;
          published_at?: string | null;
          seo_description?: string | null;
          seo_title?: string | null;
          slug?: string;
          title?: string;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "articles_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "article_categories";
            referencedColumns: ["id"];
          },
        ];
      };
      audit_logs: {
        Row: {
          action: string;
          actor_email: string | null;
          actor_id: string | null;
          created_at: string;
          details: Json;
          entity: string | null;
          entity_id: string | null;
          id: string;
        };
        Insert: {
          action: string;
          actor_email?: string | null;
          actor_id?: string | null;
          created_at?: string;
          details?: Json;
          entity?: string | null;
          entity_id?: string | null;
          id?: string;
        };
        Update: {
          action?: string;
          actor_email?: string | null;
          actor_id?: string | null;
          created_at?: string;
          details?: Json;
          entity?: string | null;
          entity_id?: string | null;
          id?: string;
        };
        Relationships: [];
      };
      backup_runs: {
        Row: {
          created_at: string;
          destination: string;
          error_message: string | null;
          finished_at: string | null;
          id: string;
          started_at: string;
          status: string;
          storage_file_count: number;
          table_counts: Json;
          total_bytes: number;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          destination?: string;
          error_message?: string | null;
          finished_at?: string | null;
          id?: string;
          started_at?: string;
          status?: string;
          storage_file_count?: number;
          table_counts?: Json;
          total_bytes?: number;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          destination?: string;
          error_message?: string | null;
          finished_at?: string | null;
          id?: string;
          started_at?: string;
          status?: string;
          storage_file_count?: number;
          table_counts?: Json;
          total_bytes?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      backups: {
        Row: {
          backup_type: string;
          created_at: string;
          created_by: string | null;
          created_by_email: string | null;
          error_message: string | null;
          id: string;
          record_counts: Json;
          size_bytes: number;
          snapshot: Json | null;
          status: string;
          total_records: number;
          version: string;
        };
        Insert: {
          backup_type?: string;
          created_at?: string;
          created_by?: string | null;
          created_by_email?: string | null;
          error_message?: string | null;
          id?: string;
          record_counts?: Json;
          size_bytes?: number;
          snapshot?: Json | null;
          status?: string;
          total_records?: number;
          version?: string;
        };
        Update: {
          backup_type?: string;
          created_at?: string;
          created_by?: string | null;
          created_by_email?: string | null;
          error_message?: string | null;
          id?: string;
          record_counts?: Json;
          size_bytes?: number;
          snapshot?: Json | null;
          status?: string;
          total_records?: number;
          version?: string;
        };
        Relationships: [];
      };
      brands: {
        Row: {
          country: string | null;
          created_at: string | null;
          description: string | null;
          featured: boolean | null;
          id: string;
          logo_url: string | null;
          name: string;
          origin: string | null;
          seo_description: string | null;
          seo_title: string | null;
          slug: string;
        };
        Insert: {
          country?: string | null;
          created_at?: string | null;
          description?: string | null;
          featured?: boolean | null;
          id?: string;
          logo_url?: string | null;
          name: string;
          origin?: string | null;
          seo_description?: string | null;
          seo_title?: string | null;
          slug: string;
        };
        Update: {
          country?: string | null;
          created_at?: string | null;
          description?: string | null;
          featured?: boolean | null;
          id?: string;
          logo_url?: string | null;
          name?: string;
          origin?: string | null;
          seo_description?: string | null;
          seo_title?: string | null;
          slug?: string;
        };
        Relationships: [];
      };
      cart_items: {
        Row: {
          cart_id: string;
          created_at: string | null;
          id: string;
          product_id: string;
          purchasing_mode: string;
          quantity: number;
          updated_at: string | null;
        };
        Insert: {
          cart_id: string;
          created_at?: string | null;
          id?: string;
          product_id: string;
          purchasing_mode?: string;
          quantity?: number;
          updated_at?: string | null;
        };
        Update: {
          cart_id?: string;
          created_at?: string | null;
          id?: string;
          product_id?: string;
          purchasing_mode?: string;
          quantity?: number;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "cart_items_cart_id_fkey";
            columns: ["cart_id"];
            isOneToOne: false;
            referencedRelation: "carts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "cart_items_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      carts: {
        Row: {
          created_at: string | null;
          id: string;
          updated_at: string | null;
          user_id: string;
        };
        Insert: {
          created_at?: string | null;
          id?: string;
          updated_at?: string | null;
          user_id: string;
        };
        Update: {
          created_at?: string | null;
          id?: string;
          updated_at?: string | null;
          user_id?: string;
        };
        Relationships: [];
      };
      categories: {
        Row: {
          created_at: string | null;
          description: string | null;
          id: string;
          image_url: string | null;
          name: string;
          seo_description: string | null;
          seo_title: string | null;
          slug: string;
        };
        Insert: {
          created_at?: string | null;
          description?: string | null;
          id?: string;
          image_url?: string | null;
          name: string;
          seo_description?: string | null;
          seo_title?: string | null;
          slug: string;
        };
        Update: {
          created_at?: string | null;
          description?: string | null;
          id?: string;
          image_url?: string | null;
          name?: string;
          seo_description?: string | null;
          seo_title?: string | null;
          slug?: string;
        };
        Relationships: [];
      };
      collection_products: {
        Row: {
          collection_id: string;
          created_at: string | null;
          id: string;
          product_id: string;
          sort_order: number | null;
        };
        Insert: {
          collection_id: string;
          created_at?: string | null;
          id?: string;
          product_id: string;
          sort_order?: number | null;
        };
        Update: {
          collection_id?: string;
          created_at?: string | null;
          id?: string;
          product_id?: string;
          sort_order?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "collection_products_collection_id_fkey";
            columns: ["collection_id"];
            isOneToOne: false;
            referencedRelation: "collections";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "collection_products_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      collections: {
        Row: {
          created_at: string | null;
          description: string | null;
          id: string;
          image_url: string | null;
          is_published: boolean | null;
          name: string;
          slug: string;
          type: string | null;
          updated_at: string | null;
        };
        Insert: {
          created_at?: string | null;
          description?: string | null;
          id?: string;
          image_url?: string | null;
          is_published?: boolean | null;
          name: string;
          slug: string;
          type?: string | null;
          updated_at?: string | null;
        };
        Update: {
          created_at?: string | null;
          description?: string | null;
          id?: string;
          image_url?: string | null;
          is_published?: boolean | null;
          name?: string;
          slug?: string;
          type?: string | null;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      contact_settings: {
        Row: {
          address: string | null;
          email: string | null;
          facebook: string | null;
          id: string;
          phone: string | null;
          updated_at: string | null;
          viber: string | null;
          working_hours: string | null;
        };
        Insert: {
          address?: string | null;
          email?: string | null;
          facebook?: string | null;
          id?: string;
          phone?: string | null;
          updated_at?: string | null;
          viber?: string | null;
          working_hours?: string | null;
        };
        Update: {
          address?: string | null;
          email?: string | null;
          facebook?: string | null;
          id?: string;
          phone?: string | null;
          updated_at?: string | null;
          viber?: string | null;
          working_hours?: string | null;
        };
        Relationships: [];
      };
      exchange_rates: {
        Row: {
          from_currency: string | null;
          id: string;
          rate: number;
          to_currency: string | null;
          updated_at: string | null;
          updated_by: string | null;
        };
        Insert: {
          from_currency?: string | null;
          id?: string;
          rate: number;
          to_currency?: string | null;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Update: {
          from_currency?: string | null;
          id?: string;
          rate?: number;
          to_currency?: string | null;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "exchange_rates_updated_by_fkey";
            columns: ["updated_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      inventory_transactions: {
        Row: {
          created_at: string | null;
          created_by: string | null;
          id: string;
          notes: string | null;
          product_id: string;
          quantity: number;
          reference_id: string | null;
          type: string;
        };
        Insert: {
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          notes?: string | null;
          product_id: string;
          quantity: number;
          reference_id?: string | null;
          type: string;
        };
        Update: {
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          notes?: string | null;
          product_id?: string;
          quantity?: number;
          reference_id?: string | null;
          type?: string;
        };
        Relationships: [
          {
            foreignKeyName: "inventory_transactions_created_by_profiles_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "inventory_transactions_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      job_secrets: {
        Row: {
          created_at: string;
          key: string;
          secret: string;
        };
        Insert: {
          created_at?: string;
          key: string;
          secret: string;
        };
        Update: {
          created_at?: string;
          key?: string;
          secret?: string;
        };
        Relationships: [];
      };
      kbz_pay_settings: {
        Row: {
          account_name: string | null;
          account_number: string | null;
          id: string;
          instructions: string | null;
          is_active: boolean | null;
          merchant_id: string | null;
          merchant_name: string | null;
          phone_number: string | null;
          qr_code_url: string | null;
          updated_at: string | null;
        };
        Insert: {
          account_name?: string | null;
          account_number?: string | null;
          id?: string;
          instructions?: string | null;
          is_active?: boolean | null;
          merchant_id?: string | null;
          merchant_name?: string | null;
          phone_number?: string | null;
          qr_code_url?: string | null;
          updated_at?: string | null;
        };
        Update: {
          account_name?: string | null;
          account_number?: string | null;
          id?: string;
          instructions?: string | null;
          is_active?: boolean | null;
          merchant_id?: string | null;
          merchant_name?: string | null;
          phone_number?: string | null;
          qr_code_url?: string | null;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      order_items: {
        Row: {
          brand_name: string | null;
          created_at: string | null;
          currency: string | null;
          exchange_rate: number | null;
          id: string;
          mmk_equivalent: number | null;
          order_id: string | null;
          product_id: string | null;
          product_name: string;
          purchasing_mode: string | null;
          quantity: number;
          sku: string | null;
          total_price_usd: number;
          unit_price_usd: number;
        };
        Insert: {
          brand_name?: string | null;
          created_at?: string | null;
          currency?: string | null;
          exchange_rate?: number | null;
          id?: string;
          mmk_equivalent?: number | null;
          order_id?: string | null;
          product_id?: string | null;
          product_name: string;
          purchasing_mode?: string | null;
          quantity: number;
          sku?: string | null;
          total_price_usd: number;
          unit_price_usd: number;
        };
        Update: {
          brand_name?: string | null;
          created_at?: string | null;
          currency?: string | null;
          exchange_rate?: number | null;
          id?: string;
          mmk_equivalent?: number | null;
          order_id?: string | null;
          product_id?: string | null;
          product_name?: string;
          purchasing_mode?: string | null;
          quantity?: number;
          sku?: string | null;
          total_price_usd?: number;
          unit_price_usd?: number;
        };
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_items_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      order_receipts: {
        Row: {
          created_at: string;
          created_by: string | null;
          generated_at: string;
          id: string;
          order_id: string;
          receipt_number: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          created_by?: string | null;
          generated_at?: string;
          id?: string;
          order_id: string;
          receipt_number: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          generated_at?: string;
          id?: string;
          order_id?: string;
          receipt_number?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "order_receipts_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: true;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
        ];
      };
      order_status_history: {
        Row: {
          created_at: string | null;
          created_by: string | null;
          id: string;
          notes: string | null;
          order_id: string;
          previous_status: Database["public"]["Enums"]["order_status"] | null;
          status: Database["public"]["Enums"]["order_status"];
        };
        Insert: {
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          notes?: string | null;
          order_id: string;
          previous_status?: Database["public"]["Enums"]["order_status"] | null;
          status: Database["public"]["Enums"]["order_status"];
        };
        Update: {
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          notes?: string | null;
          order_id?: string;
          previous_status?: Database["public"]["Enums"]["order_status"] | null;
          status?: Database["public"]["Enums"]["order_status"];
        };
        Relationships: [
          {
            foreignKeyName: "order_status_history_created_by_profiles_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_status_history_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
        ];
      };
      orders: {
        Row: {
          created_at: string | null;
          customer_email: string | null;
          customer_name: string;
          customer_phone: string;
          delivery_address: string;
          delivery_city: string;
          delivery_notes: string | null;
          exchange_rate_used: number | null;
          id: string;
          latitude: number | null;
          longitude: number | null;
          order_number: string;
          payment_method: Database["public"]["Enums"]["payment_method"];
          payment_proof_url: string | null;
          payment_status: Database["public"]["Enums"]["payment_status"] | null;
          status: Database["public"]["Enums"]["order_status"];
          total_amount_mmk: number;
          total_amount_usd: number;
          total_mmk: number | null;
          usd_mmk_rate: number;
          user_id: string | null;
        };
        Insert: {
          created_at?: string | null;
          customer_email?: string | null;
          customer_name: string;
          customer_phone: string;
          delivery_address: string;
          delivery_city: string;
          delivery_notes?: string | null;
          exchange_rate_used?: number | null;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          order_number: string;
          payment_method: Database["public"]["Enums"]["payment_method"];
          payment_proof_url?: string | null;
          payment_status?: Database["public"]["Enums"]["payment_status"] | null;
          status?: Database["public"]["Enums"]["order_status"];
          total_amount_mmk: number;
          total_amount_usd: number;
          total_mmk?: number | null;
          usd_mmk_rate: number;
          user_id?: string | null;
        };
        Update: {
          created_at?: string | null;
          customer_email?: string | null;
          customer_name?: string;
          customer_phone?: string;
          delivery_address?: string;
          delivery_city?: string;
          delivery_notes?: string | null;
          exchange_rate_used?: number | null;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          order_number?: string;
          payment_method?: Database["public"]["Enums"]["payment_method"];
          payment_proof_url?: string | null;
          payment_status?: Database["public"]["Enums"]["payment_status"] | null;
          status?: Database["public"]["Enums"]["order_status"];
          total_amount_mmk?: number;
          total_amount_usd?: number;
          total_mmk?: number | null;
          usd_mmk_rate?: number;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "orders_user_id_profiles_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      payment_proofs: {
        Row: {
          bucket_id: string | null;
          created_at: string | null;
          file_size: number | null;
          filename: string | null;
          id: string;
          image_url: string;
          mime_type: string | null;
          original_filename: string | null;
          payment_id: string;
        };
        Insert: {
          bucket_id?: string | null;
          created_at?: string | null;
          file_size?: number | null;
          filename?: string | null;
          id?: string;
          image_url: string;
          mime_type?: string | null;
          original_filename?: string | null;
          payment_id: string;
        };
        Update: {
          bucket_id?: string | null;
          created_at?: string | null;
          file_size?: number | null;
          filename?: string | null;
          id?: string;
          image_url?: string;
          mime_type?: string | null;
          original_filename?: string | null;
          payment_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "payment_proofs_payment_id_fkey";
            columns: ["payment_id"];
            isOneToOne: false;
            referencedRelation: "payments";
            referencedColumns: ["id"];
          },
        ];
      };
      payments: {
        Row: {
          amount: number;
          created_at: string | null;
          currency: string;
          id: string;
          method: string;
          order_id: string;
          status: string | null;
          transaction_id: string | null;
          updated_at: string | null;
        };
        Insert: {
          amount: number;
          created_at?: string | null;
          currency: string;
          id?: string;
          method: string;
          order_id: string;
          status?: string | null;
          transaction_id?: string | null;
          updated_at?: string | null;
        };
        Update: {
          amount?: number;
          created_at?: string | null;
          currency?: string;
          id?: string;
          method?: string;
          order_id?: string;
          status?: string | null;
          transaction_id?: string | null;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "payments_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
        ];
      };
      permissions: {
        Row: {
          created_at: string | null;
          description: string | null;
          id: string;
          name: string;
        };
        Insert: {
          created_at?: string | null;
          description?: string | null;
          id?: string;
          name: string;
        };
        Update: {
          created_at?: string | null;
          description?: string | null;
          id?: string;
          name?: string;
        };
        Relationships: [];
      };
      price_tiers: {
        Row: {
          created_at: string | null;
          id: string;
          label: string | null;
          max_qty: number | null;
          min_qty: number;
          product_id: string | null;
          unit_price_usd: number;
        };
        Insert: {
          created_at?: string | null;
          id?: string;
          label?: string | null;
          max_qty?: number | null;
          min_qty: number;
          product_id?: string | null;
          unit_price_usd: number;
        };
        Update: {
          created_at?: string | null;
          id?: string;
          label?: string | null;
          max_qty?: number | null;
          min_qty?: number;
          product_id?: string | null;
          unit_price_usd?: number;
        };
        Relationships: [
          {
            foreignKeyName: "price_tiers_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      product_images: {
        Row: {
          alt_text: string | null;
          created_at: string | null;
          display_order: number | null;
          id: string;
          is_main: boolean | null;
          product_id: string;
          sort_order: number | null;
          url: string;
        };
        Insert: {
          alt_text?: string | null;
          created_at?: string | null;
          display_order?: number | null;
          id?: string;
          is_main?: boolean | null;
          product_id: string;
          sort_order?: number | null;
          url: string;
        };
        Update: {
          alt_text?: string | null;
          created_at?: string | null;
          display_order?: number | null;
          id?: string;
          is_main?: boolean | null;
          product_id?: string;
          sort_order?: number | null;
          url?: string;
        };
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      product_specifications: {
        Row: {
          created_at: string | null;
          id: string;
          key: string;
          product_id: string;
          value: string;
        };
        Insert: {
          created_at?: string | null;
          id?: string;
          key: string;
          product_id: string;
          value: string;
        };
        Update: {
          created_at?: string | null;
          id?: string;
          key?: string;
          product_id?: string;
          value?: string;
        };
        Relationships: [
          {
            foreignKeyName: "product_specifications_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      products: {
        Row: {
          abv: number | null;
          available_retail: boolean | null;
          available_wholesale: boolean | null;
          base_price_usd: number;
          bottle_price_sgd: number | null;
          brand_id: string | null;
          category_id: string | null;
          country: string | null;
          created_at: string | null;
          description: string | null;
          featured: boolean | null;
          final_price_mmk: number | null;
          id: string;
          images: string[] | null;
          in_stock: boolean | null;
          inventory_count: number | null;
          is_featured: boolean | null;
          is_new_arrival: boolean | null;
          min_wholesale_qty: number | null;
          name: string;
          origin: string | null;
          retail_price_usd: number | null;
          search_keywords: string[] | null;
          seo_description: string | null;
          seo_title: string | null;
          short_description: string | null;
          size: string | null;
          sku: string | null;
          slug: string;
          stock_quantity: number | null;
          volume_ml: number | null;
          wholesale_price_usd: number | null;
        };
        Insert: {
          abv?: number | null;
          available_retail?: boolean | null;
          available_wholesale?: boolean | null;
          base_price_usd: number;
          bottle_price_sgd?: number | null;
          brand_id?: string | null;
          category_id?: string | null;
          country?: string | null;
          created_at?: string | null;
          description?: string | null;
          featured?: boolean | null;
          final_price_mmk?: number | null;
          id?: string;
          images?: string[] | null;
          in_stock?: boolean | null;
          inventory_count?: number | null;
          is_featured?: boolean | null;
          is_new_arrival?: boolean | null;
          min_wholesale_qty?: number | null;
          name: string;
          origin?: string | null;
          retail_price_usd?: number | null;
          search_keywords?: string[] | null;
          seo_description?: string | null;
          seo_title?: string | null;
          short_description?: string | null;
          size?: string | null;
          sku?: string | null;
          slug: string;
          stock_quantity?: number | null;
          volume_ml?: number | null;
          wholesale_price_usd?: number | null;
        };
        Update: {
          abv?: number | null;
          available_retail?: boolean | null;
          available_wholesale?: boolean | null;
          base_price_usd?: number;
          bottle_price_sgd?: number | null;
          brand_id?: string | null;
          category_id?: string | null;
          country?: string | null;
          created_at?: string | null;
          description?: string | null;
          featured?: boolean | null;
          final_price_mmk?: number | null;
          id?: string;
          images?: string[] | null;
          in_stock?: boolean | null;
          inventory_count?: number | null;
          is_featured?: boolean | null;
          is_new_arrival?: boolean | null;
          min_wholesale_qty?: number | null;
          name?: string;
          origin?: string | null;
          retail_price_usd?: number | null;
          search_keywords?: string[] | null;
          seo_description?: string | null;
          seo_title?: string | null;
          short_description?: string | null;
          size?: string | null;
          sku?: string | null;
          slug?: string;
          stock_quantity?: number | null;
          volume_ml?: number | null;
          wholesale_price_usd?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "products_brand_id_fkey";
            columns: ["brand_id"];
            isOneToOne: false;
            referencedRelation: "brands";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "products_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          avatar_url: string | null;
          created_at: string | null;
          email: string | null;
          full_name: string | null;
          id: string;
          phone: string | null;
          updated_at: string | null;
        };
        Insert: {
          avatar_url?: string | null;
          created_at?: string | null;
          email?: string | null;
          full_name?: string | null;
          id: string;
          phone?: string | null;
          updated_at?: string | null;
        };
        Update: {
          avatar_url?: string | null;
          created_at?: string | null;
          email?: string | null;
          full_name?: string | null;
          id?: string;
          phone?: string | null;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      promotion_categories: {
        Row: {
          category_id: string;
          created_at: string | null;
          id: string;
          promotion_id: string;
        };
        Insert: {
          category_id: string;
          created_at?: string | null;
          id?: string;
          promotion_id: string;
        };
        Update: {
          category_id?: string;
          created_at?: string | null;
          id?: string;
          promotion_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "promotion_categories_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "promotion_categories_promotion_id_fkey";
            columns: ["promotion_id"];
            isOneToOne: false;
            referencedRelation: "promotions";
            referencedColumns: ["id"];
          },
        ];
      };
      promotion_products: {
        Row: {
          created_at: string | null;
          id: string;
          product_id: string;
          promotion_id: string;
        };
        Insert: {
          created_at?: string | null;
          id?: string;
          product_id: string;
          promotion_id: string;
        };
        Update: {
          created_at?: string | null;
          id?: string;
          product_id?: string;
          promotion_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "promotion_products_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "promotion_products_promotion_id_fkey";
            columns: ["promotion_id"];
            isOneToOne: false;
            referencedRelation: "promotions";
            referencedColumns: ["id"];
          },
        ];
      };
      promotions: {
        Row: {
          active: boolean | null;
          created_at: string | null;
          code: string | null;
          description: string | null;
          discount_percent: number | null;
          id: string;
          is_active: boolean | null;
          product_id: string | null;
          title: string;
        };
        Insert: {
          active?: boolean | null;
          created_at?: string | null;
          code?: string | null;
          description?: string | null;
          discount_percent?: number | null;
          id?: string;
          is_active?: boolean | null;
          product_id?: string | null;
          title: string;
        };
        Update: {
          active?: boolean | null;
          created_at?: string | null;
          code?: string | null;
          description?: string | null;
          discount_percent?: number | null;
          id?: string;
          is_active?: boolean | null;
          product_id?: string | null;
          title?: string;
        };
        Relationships: [];
      };
      receipt_items: {
        Row: {
          amount: number;
          created_at: string;
          description: string;
          id: string;
          quantity: number;
          receipt_id: string;
          sort_order: number;
          unit_price: number;
        };
        Insert: {
          amount?: number;
          created_at?: string;
          description?: string;
          id?: string;
          quantity?: number;
          receipt_id: string;
          sort_order?: number;
          unit_price?: number;
        };
        Update: {
          amount?: number;
          created_at?: string;
          description?: string;
          id?: string;
          quantity?: number;
          receipt_id?: string;
          sort_order?: number;
          unit_price?: number;
        };
        Relationships: [
          {
            foreignKeyName: "receipt_items_receipt_id_fkey";
            columns: ["receipt_id"];
            isOneToOne: false;
            referencedRelation: "receipts";
            referencedColumns: ["id"];
          },
        ];
      };
      receipts: {
        Row: {
          amount_received: number;
          balance: number;
          business_address: string | null;
          business_email: string | null;
          business_logo_url: string | null;
          business_name: string;
          business_phone: string | null;
          business_tax_id: string | null;
          business_website: string | null;
          created_at: string;
          created_by: string | null;
          currency: string;
          customer_address: string | null;
          customer_company: string | null;
          customer_email: string | null;
          customer_name: string;
          customer_phone: string | null;
          discount: number;
          footer_text: string | null;
          id: string;
          notes: string | null;
          payment_date: string | null;
          payment_method: string;
          payment_status: string;
          receipt_date: string;
          receipt_number: string;
          receipt_title: string;
          shipping: number;
          source_type: string;
          subtotal: number;
          tax: number;
          total_amount: number;
          updated_at: string;
        };
        Insert: {
          amount_received?: number;
          balance?: number;
          business_address?: string | null;
          business_email?: string | null;
          business_logo_url?: string | null;
          business_name?: string;
          business_phone?: string | null;
          business_tax_id?: string | null;
          business_website?: string | null;
          created_at?: string;
          created_by?: string | null;
          currency?: string;
          customer_address?: string | null;
          customer_company?: string | null;
          customer_email?: string | null;
          customer_name?: string;
          customer_phone?: string | null;
          discount?: number;
          footer_text?: string | null;
          id?: string;
          notes?: string | null;
          payment_date?: string | null;
          payment_method?: string;
          payment_status?: string;
          receipt_date?: string;
          receipt_number: string;
          receipt_title?: string;
          shipping?: number;
          source_type?: string;
          subtotal?: number;
          tax?: number;
          total_amount?: number;
          updated_at?: string;
        };
        Update: {
          amount_received?: number;
          balance?: number;
          business_address?: string | null;
          business_email?: string | null;
          business_logo_url?: string | null;
          business_name?: string;
          business_phone?: string | null;
          business_tax_id?: string | null;
          business_website?: string | null;
          created_at?: string;
          created_by?: string | null;
          currency?: string;
          customer_address?: string | null;
          customer_company?: string | null;
          customer_email?: string | null;
          customer_name?: string;
          customer_phone?: string | null;
          discount?: number;
          footer_text?: string | null;
          id?: string;
          notes?: string | null;
          payment_date?: string | null;
          payment_method?: string;
          payment_status?: string;
          receipt_date?: string;
          receipt_number?: string;
          receipt_title?: string;
          shipping?: number;
          source_type?: string;
          subtotal?: number;
          tax?: number;
          total_amount?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      restore_events: {
        Row: {
          backup_id: string | null;
          created_at: string;
          id: string;
          mode: string;
          performed_by: string | null;
          performed_by_email: string | null;
          status: string;
          summary: Json;
        };
        Insert: {
          backup_id?: string | null;
          created_at?: string;
          id?: string;
          mode: string;
          performed_by?: string | null;
          performed_by_email?: string | null;
          status: string;
          summary?: Json;
        };
        Update: {
          backup_id?: string | null;
          created_at?: string;
          id?: string;
          mode?: string;
          performed_by?: string | null;
          performed_by_email?: string | null;
          status?: string;
          summary?: Json;
        };
        Relationships: [
          {
            foreignKeyName: "restore_events_backup_id_fkey";
            columns: ["backup_id"];
            isOneToOne: false;
            referencedRelation: "backups";
            referencedColumns: ["id"];
          },
        ];
      };
      role_permissions: {
        Row: {
          id: string;
          permission_id: string;
          role: Database["public"]["Enums"]["app_role"];
        };
        Insert: {
          id?: string;
          permission_id: string;
          role: Database["public"]["Enums"]["app_role"];
        };
        Update: {
          id?: string;
          permission_id?: string;
          role?: Database["public"]["Enums"]["app_role"];
        };
        Relationships: [
          {
            foreignKeyName: "role_permissions_permission_id_fkey";
            columns: ["permission_id"];
            isOneToOne: false;
            referencedRelation: "permissions";
            referencedColumns: ["id"];
          },
        ];
      };
      seo_settings: {
        Row: {
          description: string | null;
          id: string;
          keywords: string | null;
          og_image: string | null;
          page_path: string;
          title: string | null;
          updated_at: string | null;
        };
        Insert: {
          description?: string | null;
          id?: string;
          keywords?: string | null;
          og_image?: string | null;
          page_path: string;
          title?: string | null;
          updated_at?: string | null;
        };
        Update: {
          description?: string | null;
          id?: string;
          keywords?: string | null;
          og_image?: string | null;
          page_path?: string;
          title?: string | null;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      settings: {
        Row: {
          key: string;
          updated_at: string | null;
          value: Json;
        };
        Insert: {
          key: string;
          updated_at?: string | null;
          value: Json;
        };
        Update: {
          key?: string;
          updated_at?: string | null;
          value?: Json;
        };
        Relationships: [];
      };
      support_conversations: {
        Row: {
          created_at: string | null;
          guest_email: string | null;
          id: string;
          status: string | null;
          updated_at: string | null;
          user_id: string | null;
        };
        Insert: {
          created_at?: string | null;
          guest_email?: string | null;
          id?: string;
          status?: string | null;
          updated_at?: string | null;
          user_id?: string | null;
        };
        Update: {
          created_at?: string | null;
          guest_email?: string | null;
          id?: string;
          status?: string | null;
          updated_at?: string | null;
          user_id?: string | null;
        };
        Relationships: [];
      };
      support_messages: {
        Row: {
          content: string;
          conversation_id: string;
          created_at: string | null;
          id: string;
          sender_type: string;
        };
        Insert: {
          content: string;
          conversation_id: string;
          created_at?: string | null;
          id?: string;
          sender_type: string;
        };
        Update: {
          content?: string;
          conversation_id?: string;
          created_at?: string | null;
          id?: string;
          sender_type?: string;
        };
        Relationships: [
          {
            foreignKeyName: "support_messages_conversation_id_fkey";
            columns: ["conversation_id"];
            isOneToOne: false;
            referencedRelation: "support_conversations";
            referencedColumns: ["id"];
          },
        ];
      };
      system_settings: {
        Row: {
          key: string;
          updated_at: string;
          updated_by: string | null;
          value: Json;
        };
        Insert: {
          key: string;
          updated_at?: string;
          updated_by?: string | null;
          value?: Json;
        };
        Update: {
          key?: string;
          updated_at?: string;
          updated_by?: string | null;
          value?: Json;
        };
        Relationships: [];
      };
      user_roles: {
        Row: {
          id: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Insert: {
          id?: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Update: {
          id?: string;
          role?: Database["public"]["Enums"]["app_role"];
          user_id?: string;
        };
        Relationships: [];
      };
      wishlist_items: {
        Row: {
          created_at: string | null;
          id: string;
          product_id: string;
          wishlist_id: string;
        };
        Insert: {
          created_at?: string | null;
          id?: string;
          product_id: string;
          wishlist_id: string;
        };
        Update: {
          created_at?: string | null;
          id?: string;
          product_id?: string;
          wishlist_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "wishlist_items_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "wishlist_items_wishlist_id_fkey";
            columns: ["wishlist_id"];
            isOneToOne: false;
            referencedRelation: "wishlists";
            referencedColumns: ["id"];
          },
        ];
      };
      wishlists: {
        Row: {
          created_at: string | null;
          id: string;
          name: string | null;
          user_id: string;
        };
        Insert: {
          created_at?: string | null;
          id?: string;
          name?: string | null;
          user_id: string;
        };
        Update: {
          created_at?: string | null;
          id?: string;
          name?: string | null;
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      cancel_own_order: {
        Args: { p_order_id: string; p_reason?: string };
        Returns: undefined;
      };
      consume_admin_login_attempt: {
        Args: { p_ip_hash: string };
        Returns: boolean;
      };
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"];
          _user_id: string;
        };
        Returns: boolean;
      };
      next_standalone_receipt_number: { Args: never; Returns: string };
      process_order_inventory: {
        Args: { p_order_id: string; p_user_id: string };
        Returns: undefined;
      };
      process_order_payment: {
        Args: { p_notes?: string; p_payment_id: string; p_status: string };
        Returns: {
          generated_at: string;
          order_id: string;
          order_number: string;
          order_status: Database["public"]["Enums"]["order_status"];
          payment_id: string;
          payment_status: string;
          receipt_id: string;
          receipt_number: string;
        }[];
      };
      show_limit: { Args: never; Returns: number };
      show_trgm: { Args: { "": string }; Returns: string[] };
    };
    Enums: {
      app_role: "admin" | "moderator" | "user" | "customer" | "super_admin";
      knowledge_type:
        "product" | "policy" | "general" | "delivery" | "payment" | "brand" | "category";
      order_status:
        | "placed"
        | "verified"
        | "shipping"
        | "delivered"
        | "cancelled"
        | "pending"
        | "payment_review"
        | "payment_confirmed"
        | "preparing"
        | "dispatched"
        | "rejected";
      payment_method: "bank_transfer" | "kbz_pay" | "cash_on_delivery";
      payment_status: "pending" | "confirmed" | "rejected" | "refunded";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user", "customer", "super_admin"],
      knowledge_type: ["product", "policy", "general", "delivery", "payment", "brand", "category"],
      order_status: [
        "placed",
        "verified",
        "shipping",
        "delivered",
        "cancelled",
        "pending",
        "payment_review",
        "payment_confirmed",
        "preparing",
        "dispatched",
        "rejected",
      ],
      payment_method: ["bank_transfer", "kbz_pay", "cash_on_delivery"],
      payment_status: ["pending", "confirmed", "rejected", "refunded"],
    },
  },
} as const;
