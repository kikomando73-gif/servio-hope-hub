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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      about_sections: {
        Row: {
          body: string
          created_at: string
          id: string
          image_url: string | null
          published: boolean
          seo_description: string
          seo_title: string
          slug: string
          sort_order: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          created_at?: string
          id?: string
          image_url?: string | null
          published?: boolean
          seo_description?: string
          seo_title?: string
          slug: string
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          image_url?: string | null
          published?: boolean
          seo_description?: string
          seo_title?: string
          slug?: string
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      admin_invitations: {
        Row: {
          created_at: string
          created_by: string | null
          email: string
          expires_at: string
          id: string
          revoked: boolean
          roles: Database["public"]["Enums"]["app_role"][]
          token_hash: string
          used_at: string | null
          used_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          email: string
          expires_at: string
          id?: string
          revoked?: boolean
          roles: Database["public"]["Enums"]["app_role"][]
          token_hash: string
          used_at?: string | null
          used_by?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          email?: string
          expires_at?: string
          id?: string
          revoked?: boolean
          roles?: Database["public"]["Enums"]["app_role"][]
          token_hash?: string
          used_at?: string | null
          used_by?: string | null
        }
        Relationships: []
      }
      assistance_requests: {
        Row: {
          archived: boolean
          assigned_to: string
          category: string
          community_name: string | null
          consent: boolean
          country: string
          created_at: string
          description: string
          district: string | null
          email: string | null
          full_name: string
          id: string
          internal_notes: string
          outcome: string
          phone: string | null
          preferred_contact: string
          requester_type: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          assigned_to?: string
          category: string
          community_name?: string | null
          consent?: boolean
          country?: string
          created_at?: string
          description: string
          district?: string | null
          email?: string | null
          full_name: string
          id?: string
          internal_notes?: string
          outcome?: string
          phone?: string | null
          preferred_contact?: string
          requester_type?: string
          status?: string
          updated_at?: string
        }
        Update: {
          archived?: boolean
          assigned_to?: string
          category?: string
          community_name?: string | null
          consent?: boolean
          country?: string
          created_at?: string
          description?: string
          district?: string | null
          email?: string | null
          full_name?: string
          id?: string
          internal_notes?: string
          outcome?: string
          phone?: string | null
          preferred_contact?: string
          requester_type?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          actor_email: string | null
          actor_id: string | null
          created_at: string
          details: NonNullable<Json>
          entity: string
          entity_id: string | null
          id: number
          summary: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_email?: string | null
          actor_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          entity: string
          entity_id?: string | null
          id?: never
          summary?: string
        }
        Update: {
          action?: string
          actor_email?: string | null
          actor_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          entity?: string
          entity_id?: string | null
          id?: never
          summary?: string
        }
        Relationships: []
      }
      campaigns: {
        Row: {
          body: string
          created_at: string
          currency: string
          end_date: string | null
          funding_target: number | null
          id: string
          image_url: string | null
          program_id: string | null
          project_id: string | null
          published: boolean
          seo_description: string
          seo_title: string
          slug: string
          sort_order: number
          start_date: string | null
          summary: string
          title: string
          updated_at: string
          updates: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          body?: string
          created_at?: string
          currency?: string
          end_date?: string | null
          funding_target?: number | null
          id?: string
          image_url?: string | null
          program_id?: string | null
          project_id?: string | null
          published?: boolean
          seo_description?: string
          seo_title?: string
          slug: string
          sort_order?: number
          start_date?: string | null
          summary?: string
          title: string
          updated_at?: string
          updates?: NonNullable<Json>
        }
        Update: {
          body?: string
          created_at?: string
          currency?: string
          end_date?: string | null
          funding_target?: number | null
          id?: string
          image_url?: string | null
          program_id?: string | null
          project_id?: string | null
          published?: boolean
          seo_description?: string
          seo_title?: string
          slug?: string
          sort_order?: number
          start_date?: string | null
          summary?: string
          title?: string
          updated_at?: string
          updates?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "campaigns_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "programs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaigns_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      content_revisions: {
        Row: {
          area: string
          content: NonNullable<Json>
          created_at: string
          created_by: string | null
          entity: string
          id: string
          record_id: string
        }
        ComputedFields: never
        Insert: {
          area: string
          content: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          entity: string
          id?: string
          record_id: string
        }
        Update: {
          area?: string
          content?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          entity?: string
          id?: string
          record_id?: string
        }
        Relationships: []
      }
      donations: {
        Row: {
          amount: number
          campaign_id: string | null
          created_at: string
          currency: string
          designation: string
          donor_email: string
          donor_name: string
          donor_phone: string | null
          frequency: string
          id: string
          is_anonymous: boolean
          method: string
          notes: string | null
          program_id: string | null
          reference: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          campaign_id?: string | null
          created_at?: string
          currency?: string
          designation?: string
          donor_email: string
          donor_name: string
          donor_phone?: string | null
          frequency?: string
          id?: string
          is_anonymous?: boolean
          method?: string
          notes?: string | null
          program_id?: string | null
          reference?: string | null
          status?: string
        }
        Update: {
          amount?: number
          campaign_id?: string | null
          created_at?: string
          currency?: string
          designation?: string
          donor_email?: string
          donor_name?: string
          donor_phone?: string | null
          frequency?: string
          id?: string
          is_anonymous?: boolean
          method?: string
          notes?: string | null
          program_id?: string | null
          reference?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "donations_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "donations_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "programs"
            referencedColumns: ["id"]
          },
        ]
      }
      event_registrations: {
        Row: {
          attended: boolean
          consent: boolean
          created_at: string
          email: string
          event_id: string
          full_name: string
          id: string
          notes: string
          organisation: string
          phone: string
        }
        ComputedFields: never
        Insert: {
          attended?: boolean
          consent?: boolean
          created_at?: string
          email: string
          event_id: string
          full_name: string
          id?: string
          notes?: string
          organisation?: string
          phone?: string
        }
        Update: {
          attended?: boolean
          consent?: boolean
          created_at?: string
          email?: string
          event_id?: string
          full_name?: string
          id?: string
          notes?: string
          organisation?: string
          phone?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_registrations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          archived: boolean
          capacity: number | null
          country: string
          created_at: string
          description: string
          district: string
          end_time: string
          event_date: string
          id: string
          image_url: string | null
          organizer_email: string
          organizer_name: string
          organizer_phone: string
          published: boolean
          registration_deadline: string | null
          registration_enabled: boolean
          seo_description: string
          seo_title: string
          slug: string
          start_time: string
          status: string
          title: string
          updated_at: string
          venue: string
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          capacity?: number | null
          country?: string
          created_at?: string
          description?: string
          district?: string
          end_time: string
          event_date: string
          id?: string
          image_url?: string | null
          organizer_email?: string
          organizer_name?: string
          organizer_phone?: string
          published?: boolean
          registration_deadline?: string | null
          registration_enabled?: boolean
          seo_description?: string
          seo_title?: string
          slug: string
          start_time: string
          status?: string
          title: string
          updated_at?: string
          venue?: string
        }
        Update: {
          archived?: boolean
          capacity?: number | null
          country?: string
          created_at?: string
          description?: string
          district?: string
          end_time?: string
          event_date?: string
          id?: string
          image_url?: string | null
          organizer_email?: string
          organizer_name?: string
          organizer_phone?: string
          published?: boolean
          registration_deadline?: string | null
          registration_enabled?: boolean
          seo_description?: string
          seo_title?: string
          slug?: string
          start_time?: string
          status?: string
          title?: string
          updated_at?: string
          venue?: string
        }
        Relationships: []
      }
      impact_stats: {
        Row: {
          created_at: string
          description: string
          id: string
          label: string
          published: boolean
          sort_order: number
          suffix: string
          updated_at: string
          value: number
          verified: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          id?: string
          label: string
          published?: boolean
          sort_order?: number
          suffix?: string
          updated_at?: string
          value?: number
          verified?: boolean
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          label?: string
          published?: boolean
          sort_order?: number
          suffix?: string
          updated_at?: string
          value?: number
          verified?: boolean
        }
        Relationships: []
      }
      media_albums: {
        Row: {
          created_at: string
          description: string
          id: string
          published: boolean
          slug: string
          sort_order: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          id?: string
          published?: boolean
          slug: string
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          published?: boolean
          slug?: string
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      media_items: {
        Row: {
          album_id: string | null
          alt_text: string
          caption: string
          category: string
          consent_status: string
          created_at: string
          event_id: string | null
          featured: boolean
          id: string
          kind: string
          media_url: string
          project_id: string | null
          published: boolean
          sensitive_subjects: boolean
          sort_order: number
          storage_paths: string[]
          thumbnail_url: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          album_id?: string | null
          alt_text?: string
          caption?: string
          category?: string
          consent_status?: string
          created_at?: string
          event_id?: string | null
          featured?: boolean
          id?: string
          kind: string
          media_url: string
          project_id?: string | null
          published?: boolean
          sensitive_subjects?: boolean
          sort_order?: number
          storage_paths?: string[]
          thumbnail_url?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          album_id?: string | null
          alt_text?: string
          caption?: string
          category?: string
          consent_status?: string
          created_at?: string
          event_id?: string | null
          featured?: boolean
          id?: string
          kind?: string
          media_url?: string
          project_id?: string | null
          published?: boolean
          sensitive_subjects?: boolean
          sort_order?: number
          storage_paths?: string[]
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "media_items_album_id_fkey"
            columns: ["album_id"]
            isOneToOne: false
            referencedRelation: "media_albums"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "media_items_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "media_items_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          created_at: string
          email: string
          id: string
          is_read: boolean
          kind: string
          message: string
          name: string
          phone: string | null
          subject: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          is_read?: boolean
          kind?: string
          message: string
          name: string
          phone?: string | null
          subject?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          is_read?: boolean
          kind?: string
          message?: string
          name?: string
          phone?: string | null
          subject?: string | null
        }
        Relationships: []
      }
      nav_items: {
        Row: {
          created_at: string
          external: boolean
          href: string
          id: string
          label: string
          location: string
          parent_id: string | null
          sort_order: number
          updated_at: string
          visible: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          external?: boolean
          href: string
          id?: string
          label: string
          location?: string
          parent_id?: string | null
          sort_order?: number
          updated_at?: string
          visible?: boolean
        }
        Update: {
          created_at?: string
          external?: boolean
          href?: string
          id?: string
          label?: string
          location?: string
          parent_id?: string | null
          sort_order?: number
          updated_at?: string
          visible?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "nav_items_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "nav_items"
            referencedColumns: ["id"]
          },
        ]
      }
      newsletter_subscribers: {
        Row: {
          consent: boolean
          created_at: string
          email: string
          id: string
          name: string
          status: string
        }
        ComputedFields: never
        Insert: {
          consent?: boolean
          created_at?: string
          email: string
          id?: string
          name?: string
          status?: string
        }
        Update: {
          consent?: boolean
          created_at?: string
          email?: string
          id?: string
          name?: string
          status?: string
        }
        Relationships: []
      }
      page_documents: {
        Row: {
          created_at: string
          draft: NonNullable<Json>
          og_image_url: string | null
          published: Json | null
          published_at: string | null
          published_og_image_url: string | null
          published_seo_description: string | null
          published_seo_title: string | null
          published_title: string | null
          seo_description: string
          seo_title: string
          slug: string
          status: string
          title: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          draft?: NonNullable<Json>
          og_image_url?: string | null
          published?: Json | null
          published_at?: string | null
          published_og_image_url?: string | null
          published_seo_description?: string | null
          published_seo_title?: string | null
          published_title?: string | null
          seo_description?: string
          seo_title?: string
          slug: string
          status?: string
          title?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          created_at?: string
          draft?: NonNullable<Json>
          og_image_url?: string | null
          published?: Json | null
          published_at?: string | null
          published_og_image_url?: string | null
          published_seo_description?: string | null
          published_seo_title?: string | null
          published_title?: string | null
          seo_description?: string
          seo_title?: string
          slug?: string
          status?: string
          title?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      page_revisions: {
        Row: {
          content: NonNullable<Json>
          created_at: string
          created_by: string | null
          id: string
          note: string
          seo: NonNullable<Json>
          slug: string
          title: string
        }
        ComputedFields: never
        Insert: {
          content: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string
          seo?: NonNullable<Json>
          slug: string
          title?: string
        }
        Update: {
          content?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string
          seo?: NonNullable<Json>
          slug?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "page_revisions_slug_fkey"
            columns: ["slug"]
            isOneToOne: false
            referencedRelation: "page_documents"
            referencedColumns: ["slug"]
          },
        ]
      }
      partners: {
        Row: {
          body: string
          category: string
          created_at: string
          id: string
          image_url: string | null
          published: boolean
          seo_description: string
          seo_title: string
          slug: string
          sort_order: number
          title: string
          updated_at: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          body?: string
          category?: string
          created_at?: string
          id?: string
          image_url?: string | null
          published?: boolean
          seo_description?: string
          seo_title?: string
          slug: string
          sort_order?: number
          title: string
          updated_at?: string
          website?: string | null
        }
        Update: {
          body?: string
          category?: string
          created_at?: string
          id?: string
          image_url?: string | null
          published?: boolean
          seo_description?: string
          seo_title?: string
          slug?: string
          sort_order?: number
          title?: string
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      partnership_inquiries: {
        Row: {
          consent: boolean
          contact_name: string
          created_at: string
          email: string
          id: string
          internal_notes: string
          message: string
          organisation: string
          partnership_type: string
          phone: string
          status: string
          updated_at: string
          website: string
        }
        ComputedFields: never
        Insert: {
          consent?: boolean
          contact_name: string
          created_at?: string
          email: string
          id?: string
          internal_notes?: string
          message: string
          organisation: string
          partnership_type: string
          phone?: string
          status?: string
          updated_at?: string
          website?: string
        }
        Update: {
          consent?: boolean
          contact_name?: string
          created_at?: string
          email?: string
          id?: string
          internal_notes?: string
          message?: string
          organisation?: string
          partnership_type?: string
          phone?: string
          status?: string
          updated_at?: string
          website?: string
        }
        Relationships: []
      }
      partnership_sections: {
        Row: {
          body: string
          created_at: string
          id: string
          published: boolean
          slug: string
          sort_order: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          created_at?: string
          id?: string
          published?: boolean
          slug: string
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          published?: boolean
          slug?: string
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      posts: {
        Row: {
          author: string
          body: string
          category: string
          content: Json | null
          cover_url: string | null
          created_at: string
          excerpt: string
          featured: boolean
          gallery: NonNullable<Json>
          id: string
          published: boolean
          published_at: string | null
          related_article_ids: string[]
          seo_description: string
          seo_title: string
          slug: string
          status: string
          tags: string[]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author?: string
          body?: string
          category?: string
          content?: Json | null
          cover_url?: string | null
          created_at?: string
          excerpt?: string
          featured?: boolean
          gallery?: NonNullable<Json>
          id?: string
          published?: boolean
          published_at?: string | null
          related_article_ids?: string[]
          seo_description?: string
          seo_title?: string
          slug: string
          status?: string
          tags?: string[]
          title: string
          updated_at?: string
        }
        Update: {
          author?: string
          body?: string
          category?: string
          content?: Json | null
          cover_url?: string | null
          created_at?: string
          excerpt?: string
          featured?: boolean
          gallery?: NonNullable<Json>
          id?: string
          published?: boolean
          published_at?: string | null
          related_article_ids?: string[]
          seo_description?: string
          seo_title?: string
          slug?: string
          status?: string
          tags?: string[]
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      programs: {
        Row: {
          activities: string
          body: string
          calls_to_action: NonNullable<Json>
          created_at: string
          gallery: NonNullable<Json>
          id: string
          image_url: string | null
          impact_metrics: NonNullable<Json>
          objectives: string
          published: boolean
          related_story_ids: string[]
          seo_description: string
          seo_title: string
          slug: string
          sort_order: number
          summary: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activities?: string
          body?: string
          calls_to_action?: NonNullable<Json>
          created_at?: string
          gallery?: NonNullable<Json>
          id?: string
          image_url?: string | null
          impact_metrics?: NonNullable<Json>
          objectives?: string
          published?: boolean
          related_story_ids?: string[]
          seo_description?: string
          seo_title?: string
          slug: string
          sort_order?: number
          summary?: string
          title: string
          updated_at?: string
        }
        Update: {
          activities?: string
          body?: string
          calls_to_action?: NonNullable<Json>
          created_at?: string
          gallery?: NonNullable<Json>
          id?: string
          image_url?: string | null
          impact_metrics?: NonNullable<Json>
          objectives?: string
          published?: boolean
          related_story_ids?: string[]
          seo_description?: string
          seo_title?: string
          slug?: string
          sort_order?: number
          summary?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      project_finances: {
        Row: {
          beneficiaries_reached: number | null
          beneficiaries_verified: boolean
          budget: number | null
          budget_approved: boolean
          currency: string
          funding_received: number | null
          funding_target: number | null
          funding_verified: boolean
          project_id: string
        }
        ComputedFields: never
        Insert: {
          beneficiaries_reached?: number | null
          beneficiaries_verified?: boolean
          budget?: number | null
          budget_approved?: boolean
          currency?: string
          funding_received?: number | null
          funding_target?: number | null
          funding_verified?: boolean
          project_id: string
        }
        Update: {
          beneficiaries_reached?: number | null
          beneficiaries_verified?: boolean
          budget?: number | null
          budget_approved?: boolean
          currency?: string
          funding_received?: number | null
          funding_target?: number | null
          funding_verified?: boolean
          project_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_finances_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: true
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          archived: boolean
          body: string
          country: string | null
          created_at: string
          district: string | null
          end_date: string | null
          gallery: NonNullable<Json>
          id: string
          image_url: string | null
          location: string | null
          objectives: string
          program_id: string | null
          progress_updates: NonNullable<Json>
          project_manager: string | null
          published: boolean
          related_campaigns: NonNullable<Json>
          seo_description: string
          seo_title: string
          slug: string
          sort_order: number
          start_date: string | null
          status: string
          summary: string
          supporting_documents: NonNullable<Json>
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          body?: string
          country?: string | null
          created_at?: string
          district?: string | null
          end_date?: string | null
          gallery?: NonNullable<Json>
          id?: string
          image_url?: string | null
          location?: string | null
          objectives?: string
          program_id?: string | null
          progress_updates?: NonNullable<Json>
          project_manager?: string | null
          published?: boolean
          related_campaigns?: NonNullable<Json>
          seo_description?: string
          seo_title?: string
          slug: string
          sort_order?: number
          start_date?: string | null
          status?: string
          summary?: string
          supporting_documents?: NonNullable<Json>
          title: string
          updated_at?: string
        }
        Update: {
          archived?: boolean
          body?: string
          country?: string | null
          created_at?: string
          district?: string | null
          end_date?: string | null
          gallery?: NonNullable<Json>
          id?: string
          image_url?: string | null
          location?: string | null
          objectives?: string
          program_id?: string | null
          progress_updates?: NonNullable<Json>
          project_manager?: string | null
          published?: boolean
          related_campaigns?: NonNullable<Json>
          seo_description?: string
          seo_title?: string
          slug?: string
          sort_order?: number
          start_date?: string | null
          status?: string
          summary?: string
          supporting_documents?: NonNullable<Json>
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "projects_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "programs"
            referencedColumns: ["id"]
          },
        ]
      }
      reports_publications: {
        Row: {
          category: string
          cover_url: string | null
          created_at: string
          file_url: string | null
          id: string
          published: boolean
          seo_description: string
          seo_title: string
          sort_order: number
          summary: string
          title: string
          updated_at: string
          year: number | null
        }
        ComputedFields: never
        Insert: {
          category?: string
          cover_url?: string | null
          created_at?: string
          file_url?: string | null
          id?: string
          published?: boolean
          seo_description?: string
          seo_title?: string
          sort_order?: number
          summary?: string
          title: string
          updated_at?: string
          year?: number | null
        }
        Update: {
          category?: string
          cover_url?: string | null
          created_at?: string
          file_url?: string | null
          id?: string
          published?: boolean
          seo_description?: string
          seo_title?: string
          sort_order?: number
          summary?: string
          title?: string
          updated_at?: string
          year?: number | null
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          abbreviation: string
          about_intro: string | null
          accent_color: string | null
          address: string | null
          copyright_text: string
          country: string
          district: string | null
          domain: string | null
          donate_instructions: string | null
          donate_intro: string | null
          donation_amounts: string
          donation_currency: string
          email: string | null
          facebook_url: string | null
          favicon_url: string | null
          footer_logo_url: string | null
          footer_text: string
          header_logo_url: string | null
          hero_image_url: string | null
          hero_subtitle: string
          hero_title: string
          id: number
          instagram_url: string | null
          legal_status: string
          linkedin_url: string | null
          logo_url: string | null
          maintenance_message: string
          maintenance_mode: boolean
          map_verified: boolean
          mission: string | null
          motto: string
          newsletter_enabled: boolean
          newsletter_intro: string
          og_image_url: string | null
          org_name: string
          phone: string | null
          primary_color: string | null
          registration_number: string | null
          seo_description: string
          seo_title: string
          updated_at: string
          values: string | null
          vision: string | null
          volunteer_intro: string | null
          whatsapp: string | null
          x_url: string | null
          youtube_url: string | null
        }
        ComputedFields: never
        Insert: {
          abbreviation?: string
          about_intro?: string | null
          accent_color?: string | null
          address?: string | null
          copyright_text?: string
          country?: string
          district?: string | null
          domain?: string | null
          donate_instructions?: string | null
          donate_intro?: string | null
          donation_amounts?: string
          donation_currency?: string
          email?: string | null
          facebook_url?: string | null
          favicon_url?: string | null
          footer_logo_url?: string | null
          footer_text?: string
          header_logo_url?: string | null
          hero_image_url?: string | null
          hero_subtitle?: string
          hero_title?: string
          id?: number
          instagram_url?: string | null
          legal_status?: string
          linkedin_url?: string | null
          logo_url?: string | null
          maintenance_message?: string
          maintenance_mode?: boolean
          map_verified?: boolean
          mission?: string | null
          motto?: string
          newsletter_enabled?: boolean
          newsletter_intro?: string
          og_image_url?: string | null
          org_name?: string
          phone?: string | null
          primary_color?: string | null
          registration_number?: string | null
          seo_description?: string
          seo_title?: string
          updated_at?: string
          values?: string | null
          vision?: string | null
          volunteer_intro?: string | null
          whatsapp?: string | null
          x_url?: string | null
          youtube_url?: string | null
        }
        Update: {
          abbreviation?: string
          about_intro?: string | null
          accent_color?: string | null
          address?: string | null
          copyright_text?: string
          country?: string
          district?: string | null
          domain?: string | null
          donate_instructions?: string | null
          donate_intro?: string | null
          donation_amounts?: string
          donation_currency?: string
          email?: string | null
          facebook_url?: string | null
          favicon_url?: string | null
          footer_logo_url?: string | null
          footer_text?: string
          header_logo_url?: string | null
          hero_image_url?: string | null
          hero_subtitle?: string
          hero_title?: string
          id?: number
          instagram_url?: string | null
          legal_status?: string
          linkedin_url?: string | null
          logo_url?: string | null
          maintenance_message?: string
          maintenance_mode?: boolean
          map_verified?: boolean
          mission?: string | null
          motto?: string
          newsletter_enabled?: boolean
          newsletter_intro?: string
          og_image_url?: string | null
          org_name?: string
          phone?: string | null
          primary_color?: string | null
          registration_number?: string | null
          seo_description?: string
          seo_title?: string
          updated_at?: string
          values?: string | null
          vision?: string | null
          volunteer_intro?: string | null
          whatsapp?: string | null
          x_url?: string | null
          youtube_url?: string | null
        }
        Relationships: []
      }
      team_members: {
        Row: {
          body: string
          created_at: string
          id: string
          image_url: string | null
          position: string
          published: boolean
          seo_description: string
          seo_title: string
          slug: string
          sort_order: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          created_at?: string
          id?: string
          image_url?: string | null
          position?: string
          published?: boolean
          seo_description?: string
          seo_title?: string
          slug: string
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          image_url?: string | null
          position?: string
          published?: boolean
          seo_description?: string
          seo_title?: string
          slug?: string
          sort_order?: number
          title?: string
          updated_at?: string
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
      volunteer_applications: {
        Row: {
          admin_notes: string
          assigned_activities: string
          availability: string
          consent: boolean
          country: string
          created_at: string
          district: string | null
          email: string
          experience: string
          full_name: string
          id: string
          interests: string
          motivation: string
          phone: string | null
          skills: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string
          assigned_activities?: string
          availability?: string
          consent?: boolean
          country?: string
          created_at?: string
          district?: string | null
          email: string
          experience?: string
          full_name: string
          id?: string
          interests?: string
          motivation?: string
          phone?: string | null
          skills?: string
          status?: string
          updated_at?: string
        }
        Update: {
          admin_notes?: string
          assigned_activities?: string
          availability?: string
          consent?: boolean
          country?: string
          created_at?: string
          district?: string | null
          email?: string
          experience?: string
          full_name?: string
          id?: string
          interests?: string
          motivation?: string
          phone?: string | null
          skills?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      volunteer_hours: {
        Row: {
          activity: string
          application_id: string
          created_at: string
          date: string
          hours: number
          id: string
          notes: string
        }
        ComputedFields: never
        Insert: {
          activity: string
          application_id: string
          created_at?: string
          date?: string
          hours: number
          id?: string
          notes?: string
        }
        Update: {
          activity?: string
          application_id?: string
          created_at?: string
          date?: string
          hours?: number
          id?: string
          notes?: string
        }
        Relationships: [
          {
            foreignKeyName: "volunteer_hours_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "volunteer_applications"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      public_campaign_progress: {
        Row: {
          campaign_id: string | null
          currency: string | null
          verified_count: number | null
          verified_total: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "donations_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      public_project_finances: {
        Row: {
          beneficiaries_reached: number | null
          budget: number | null
          currency: string | null
          funding_received: number | null
          funding_target: number | null
          project_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "project_finances_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: true
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      accept_admin_invitation: {
        Args: { _token: string }
        Returns: Database["public"]["Enums"]["app_role"][]
      }
      admin_list_staff: {
        Args: Record<PropertyKey, never>
        Returns: {
          email: string
          last_sign_in_at: string
          mfa_enabled: boolean
          roles: string[]
          user_id: string
        }[]
      }
      admin_overview: { Args: { _from?: string; _to?: string }; Returns: Json }
      admin_set_user_roles: {
        Args: {
          _roles: Database["public"]["Enums"]["app_role"][]
          _user_id: string
        }
        Returns: undefined
      }
      can_manage: {
        Args: { _area: string; _user_id: string }
        Returns: boolean
      }
      can_use_media: { Args: { _user_id: string }; Returns: boolean }
      create_admin_invitation: {
        Args: {
          _email: string
          _hours?: number
          _roles: Database["public"]["Enums"]["app_role"][]
        }
        Returns: string
      }
      event_registration_count: { Args: { _event_id: string }; Returns: number }
      get_published_page: { Args: { _slug: string }; Returns: Json }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_staff: { Args: { _user_id: string }; Returns: boolean }
      list_published_pages: {
        Args: Record<PropertyKey, never>
        Returns: {
          slug: string
          title: string
        }[]
      }
      log_admin_event: {
        Args: { _action: string; _entity: string; _entity_id?: string }
        Returns: undefined
      }
      mfa_ok: { Args: Record<PropertyKey, never>; Returns: boolean }
      restore_content_revision: { Args: { _id: string }; Returns: undefined }
      revoke_admin_invitation: { Args: { _id: string }; Returns: undefined }
    }
    Enums: {
      app_role:
        | "admin"
        | "editor"
        | "content_manager"
        | "programme_manager"
        | "finance_officer"
        | "volunteer_coordinator"
        | "case_officer"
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
      app_role: [
        "admin",
        "editor",
        "content_manager",
        "programme_manager",
        "finance_officer",
        "volunteer_coordinator",
        "case_officer",
      ],
    },
  },
} as const
