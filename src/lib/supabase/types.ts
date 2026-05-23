export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      blockers: {
        Row: {
          created_at: string | null
          description: string
          id: string
          raised_by: string | null
          resolved_at: string | null
          resolved_by: string | null
          status: Database["public"]["Enums"]["blocker_status"] | null
          task_id: string | null
          title: string
          type: Database["public"]["Enums"]["blocker_type"]
        }
        Insert: {
          created_at?: string | null
          description: string
          id?: string
          raised_by?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: Database["public"]["Enums"]["blocker_status"] | null
          task_id?: string | null
          title: string
          type: Database["public"]["Enums"]["blocker_type"]
        }
        Update: {
          created_at?: string | null
          description?: string
          id?: string
          raised_by?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: Database["public"]["Enums"]["blocker_status"] | null
          task_id?: string | null
          title?: string
          type?: Database["public"]["Enums"]["blocker_type"]
        }
        Relationships: [
          { foreignKeyName: "blockers_raised_by_fkey"; columns: ["raised_by"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
          { foreignKeyName: "blockers_resolved_by_fkey"; columns: ["resolved_by"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
          { foreignKeyName: "blockers_task_id_fkey"; columns: ["task_id"]; isOneToOne: false; referencedRelation: "tasks"; referencedColumns: ["id"] },
        ]
      }
      cohort_members: {
        Row: {
          cohort_id: string | null
          created_at: string | null
          end_date: string
          id: string
          intern_id: string | null
          mentor_id: string | null
          start_date: string
        }
        Insert: {
          cohort_id?: string | null
          created_at?: string | null
          end_date: string
          id?: string
          intern_id?: string | null
          mentor_id?: string | null
          start_date: string
        }
        Update: {
          cohort_id?: string | null
          created_at?: string | null
          end_date?: string
          id?: string
          intern_id?: string | null
          mentor_id?: string | null
          start_date?: string
        }
        Relationships: [
          { foreignKeyName: "cohort_members_cohort_id_fkey"; columns: ["cohort_id"]; isOneToOne: false; referencedRelation: "cohorts"; referencedColumns: ["id"] },
          { foreignKeyName: "cohort_members_intern_id_fkey"; columns: ["intern_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
          { foreignKeyName: "cohort_members_mentor_id_fkey"; columns: ["mentor_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
        ]
      }
      cohorts: {
        Row: {
          created_at: string | null
          created_by: string | null
          end_date: string
          id: string
          name: string
          program_length_weeks: number | null
          start_date: string
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          end_date: string
          id?: string
          name: string
          program_length_weeks?: number | null
          start_date: string
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          end_date?: string
          id?: string
          name?: string
          program_length_weeks?: number | null
          start_date?: string
        }
        Relationships: [
          { foreignKeyName: "cohorts_created_by_fkey"; columns: ["created_by"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
        ]
      }
      daily_updates: {
        Row: {
          for_date: string | null
          has_blocker: boolean | null
          hours_spent: number | null
          id: string
          intern_id: string | null
          next_day_plan: string | null
          status: Database["public"]["Enums"]["update_status"] | null
          submitted_at: string | null
          task_id: string | null
          work_done: string
        }
        Insert: {
          for_date?: string | null
          has_blocker?: boolean | null
          hours_spent?: number | null
          id?: string
          intern_id?: string | null
          next_day_plan?: string | null
          status?: Database["public"]["Enums"]["update_status"] | null
          submitted_at?: string | null
          task_id?: string | null
          work_done: string
        }
        Update: {
          for_date?: string | null
          has_blocker?: boolean | null
          hours_spent?: number | null
          id?: string
          intern_id?: string | null
          next_day_plan?: string | null
          status?: Database["public"]["Enums"]["update_status"] | null
          submitted_at?: string | null
          task_id?: string | null
          work_done?: string
        }
        Relationships: [
          { foreignKeyName: "daily_updates_intern_id_fkey"; columns: ["intern_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
          { foreignKeyName: "daily_updates_task_id_fkey"; columns: ["task_id"]; isOneToOne: false; referencedRelation: "tasks"; referencedColumns: ["id"] },
        ]
      }
      engagement_events: {
        Row: {
          actor_id: string | null
          id: string
          kind: string
          occurred_at: string | null
          target_id: string | null
          target_table: string | null
        }
        Insert: {
          actor_id?: string | null
          id?: string
          kind: string
          occurred_at?: string | null
          target_id?: string | null
          target_table?: string | null
        }
        Update: {
          actor_id?: string | null
          id?: string
          kind?: string
          occurred_at?: string | null
          target_id?: string | null
          target_table?: string | null
        }
        Relationships: [
          { foreignKeyName: "engagement_events_actor_id_fkey"; columns: ["actor_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
        ]
      }
      hire_recommendations: {
        Row: {
          created_at: string | null
          id: string
          intern_id: string | null
          justification: string
          recommender_id: string | null
          signal: Database["public"]["Enums"]["hire_signal"]
        }
        Insert: {
          created_at?: string | null
          id?: string
          intern_id?: string | null
          justification: string
          recommender_id?: string | null
          signal: Database["public"]["Enums"]["hire_signal"]
        }
        Update: {
          created_at?: string | null
          id?: string
          intern_id?: string | null
          justification?: string
          recommender_id?: string | null
          signal?: Database["public"]["Enums"]["hire_signal"]
        }
        Relationships: [
          { foreignKeyName: "hire_recommendations_intern_id_fkey"; columns: ["intern_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
          { foreignKeyName: "hire_recommendations_recommender_id_fkey"; columns: ["recommender_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
        ]
      }
      milestone_completions: {
        Row: {
          completed_at: string | null
          id: string
          intern_id: string | null
          milestone_id: string | null
          notes: string | null
        }
        Insert: {
          completed_at?: string | null
          id?: string
          intern_id?: string | null
          milestone_id?: string | null
          notes?: string | null
        }
        Update: {
          completed_at?: string | null
          id?: string
          intern_id?: string | null
          milestone_id?: string | null
          notes?: string | null
        }
        Relationships: [
          { foreignKeyName: "milestone_completions_intern_id_fkey"; columns: ["intern_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
          { foreignKeyName: "milestone_completions_milestone_id_fkey"; columns: ["milestone_id"]; isOneToOne: false; referencedRelation: "milestones"; referencedColumns: ["id"] },
        ]
      }
      milestones: {
        Row: {
          cohort_id: string | null
          created_at: string | null
          description: string | null
          due_week: number
          id: string
          name: string
          order_index: number
        }
        Insert: {
          cohort_id?: string | null
          created_at?: string | null
          description?: string | null
          due_week: number
          id?: string
          name: string
          order_index: number
        }
        Update: {
          cohort_id?: string | null
          created_at?: string | null
          description?: string | null
          due_week?: number
          id?: string
          name?: string
          order_index?: number
        }
        Relationships: [
          { foreignKeyName: "milestones_cohort_id_fkey"; columns: ["cohort_id"]; isOneToOne: false; referencedRelation: "cohorts"; referencedColumns: ["id"] },
        ]
      }
      notifications: {
        Row: {
          created_at: string | null
          id: string
          kind: string
          payload: Json
          read_at: string | null
          recipient_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          kind: string
          payload?: Json
          read_at?: string | null
          recipient_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          kind?: string
          payload?: Json
          read_at?: string | null
          recipient_id?: string | null
        }
        Relationships: [
          { foreignKeyName: "notifications_recipient_id_fkey"; columns: ["recipient_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
        ]
      }
      peer_reviews: {
        Row: {
          collaboration_rating: number | null
          comments: string | null
          created_at: string | null
          id: string
          is_self: boolean | null
          milestone_id: string | null
          reviewer_id: string | null
          subject_id: string | null
          technical_rating: number | null
        }
        Insert: {
          collaboration_rating?: number | null
          comments?: string | null
          created_at?: string | null
          id?: string
          is_self?: boolean | null
          milestone_id?: string | null
          reviewer_id?: string | null
          subject_id?: string | null
          technical_rating?: number | null
        }
        Update: {
          collaboration_rating?: number | null
          comments?: string | null
          created_at?: string | null
          id?: string
          is_self?: boolean | null
          milestone_id?: string | null
          reviewer_id?: string | null
          subject_id?: string | null
          technical_rating?: number | null
        }
        Relationships: [
          { foreignKeyName: "peer_reviews_milestone_id_fkey"; columns: ["milestone_id"]; isOneToOne: false; referencedRelation: "milestones"; referencedColumns: ["id"] },
          { foreignKeyName: "peer_reviews_reviewer_id_fkey"; columns: ["reviewer_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
          { foreignKeyName: "peer_reviews_subject_id_fkey"; columns: ["subject_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          department: string | null
          email: string
          full_name: string
          id: string
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          department?: string | null
          email: string
          full_name: string
          id: string
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          department?: string | null
          email?: string
          full_name?: string
          id?: string
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string | null
        }
        Relationships: []
      }
      project_members: {
        Row: {
          added_at: string | null
          id: string
          project_id: string | null
          user_id: string | null
        }
        Insert: {
          added_at?: string | null
          id?: string
          project_id?: string | null
          user_id?: string | null
        }
        Update: {
          added_at?: string | null
          id?: string
          project_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          { foreignKeyName: "project_members_project_id_fkey"; columns: ["project_id"]; isOneToOne: false; referencedRelation: "projects"; referencedColumns: ["id"] },
          { foreignKeyName: "project_members_user_id_fkey"; columns: ["user_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
        ]
      }
      projects: {
        Row: {
          created_at: string | null
          created_by: string | null
          description: string | null
          due_date: string | null
          id: string
          name: string
          priority: Database["public"]["Enums"]["project_priority"] | null
          status: Database["public"]["Enums"]["project_status"] | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          name: string
          priority?: Database["public"]["Enums"]["project_priority"] | null
          status?: Database["public"]["Enums"]["project_status"] | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          name?: string
          priority?: Database["public"]["Enums"]["project_priority"] | null
          status?: Database["public"]["Enums"]["project_status"] | null
          updated_at?: string | null
        }
        Relationships: [
          { foreignKeyName: "projects_created_by_fkey"; columns: ["created_by"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
        ]
      }
      reviews: {
        Row: {
          created_at: string | null
          decision: Database["public"]["Enums"]["update_status"]
          id: string
          points: number
          remarks: string
          reviewer_id: string | null
          update_id: string | null
        }
        Insert: {
          created_at?: string | null
          decision: Database["public"]["Enums"]["update_status"]
          id?: string
          points: number
          remarks: string
          reviewer_id?: string | null
          update_id?: string | null
        }
        Update: {
          created_at?: string | null
          decision?: Database["public"]["Enums"]["update_status"]
          id?: string
          points?: number
          remarks?: string
          reviewer_id?: string | null
          update_id?: string | null
        }
        Relationships: [
          { foreignKeyName: "reviews_reviewer_id_fkey"; columns: ["reviewer_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
          { foreignKeyName: "reviews_update_id_fkey"; columns: ["update_id"]; isOneToOne: true; referencedRelation: "daily_updates"; referencedColumns: ["id"] },
        ]
      }
      task_comments: {
        Row: {
          author_id: string | null
          body: string
          created_at: string | null
          id: string
          task_id: string | null
        }
        Insert: {
          author_id?: string | null
          body: string
          created_at?: string | null
          id?: string
          task_id?: string | null
        }
        Update: {
          author_id?: string | null
          body?: string
          created_at?: string | null
          id?: string
          task_id?: string | null
        }
        Relationships: [
          { foreignKeyName: "task_comments_author_id_fkey"; columns: ["author_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
          { foreignKeyName: "task_comments_task_id_fkey"; columns: ["task_id"]; isOneToOne: false; referencedRelation: "tasks"; referencedColumns: ["id"] },
        ]
      }
      tasks: {
        Row: {
          assignee_id: string | null
          created_at: string | null
          created_by: string | null
          description: string | null
          due_date: string | null
          id: string
          priority: Database["public"]["Enums"]["task_priority"] | null
          project_id: string | null
          status: Database["public"]["Enums"]["task_status"] | null
          title: string
          updated_at: string | null
        }
        Insert: {
          assignee_id?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          priority?: Database["public"]["Enums"]["task_priority"] | null
          project_id?: string | null
          status?: Database["public"]["Enums"]["task_status"] | null
          title: string
          updated_at?: string | null
        }
        Update: {
          assignee_id?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          priority?: Database["public"]["Enums"]["task_priority"] | null
          project_id?: string | null
          status?: Database["public"]["Enums"]["task_status"] | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          { foreignKeyName: "tasks_assignee_id_fkey"; columns: ["assignee_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
          { foreignKeyName: "tasks_created_by_fkey"; columns: ["created_by"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
          { foreignKeyName: "tasks_project_id_fkey"; columns: ["project_id"]; isOneToOne: false; referencedRelation: "projects"; referencedColumns: ["id"] },
        ]
      }
      update_attachments: {
        Row: {
          file_name: string
          id: string
          mime_type: string | null
          size_bytes: number | null
          storage_path: string
          update_id: string | null
        }
        Insert: {
          file_name: string
          id?: string
          mime_type?: string | null
          size_bytes?: number | null
          storage_path: string
          update_id?: string | null
        }
        Update: {
          file_name?: string
          id?: string
          mime_type?: string | null
          size_bytes?: number | null
          storage_path?: string
          update_id?: string | null
        }
        Relationships: [
          { foreignKeyName: "update_attachments_update_id_fkey"; columns: ["update_id"]; isOneToOne: false; referencedRelation: "daily_updates"; referencedColumns: ["id"] },
        ]
      }
      update_links: {
        Row: {
          id: string
          label: string | null
          update_id: string | null
          url: string
        }
        Insert: {
          id?: string
          label?: string | null
          update_id?: string | null
          url: string
        }
        Update: {
          id?: string
          label?: string | null
          update_id?: string | null
          url?: string
        }
        Relationships: [
          { foreignKeyName: "update_links_update_id_fkey"; columns: ["update_id"]; isOneToOne: false; referencedRelation: "daily_updates"; referencedColumns: ["id"] },
        ]
      }
      weekly_checkins: {
        Row: {
          communication_rating: number | null
          created_at: string | null
          id: string
          intern_id: string | null
          learning_velocity_rating: number | null
          mentor_id: string | null
          notes: string | null
          ownership_rating: number | null
          technical_rating: number | null
          week_of: string
        }
        Insert: {
          communication_rating?: number | null
          created_at?: string | null
          id?: string
          intern_id?: string | null
          learning_velocity_rating?: number | null
          mentor_id?: string | null
          notes?: string | null
          ownership_rating?: number | null
          technical_rating?: number | null
          week_of: string
        }
        Update: {
          communication_rating?: number | null
          created_at?: string | null
          id?: string
          intern_id?: string | null
          learning_velocity_rating?: number | null
          mentor_id?: string | null
          notes?: string | null
          ownership_rating?: number | null
          technical_rating?: number | null
          week_of?: string
        }
        Relationships: [
          { foreignKeyName: "weekly_checkins_intern_id_fkey"; columns: ["intern_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
          { foreignKeyName: "weekly_checkins_mentor_id_fkey"; columns: ["mentor_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
        ]
      }
    }
    Views: { [_ in never]: never }
    Functions: {
      is_director: { Args: never; Returns: boolean }
      is_manager: { Args: never; Returns: boolean }
      is_mentor_of: { Args: { p_intern_id: string }; Returns: boolean }
      show_limit: { Args: never; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
    }
    Enums: {
      blocker_status: "open" | "in_progress" | "resolved"
      blocker_type: "technical" | "access" | "dependency" | "other"
      hire_signal: "strong_hire" | "hire" | "lean_no" | "no_hire"
      project_priority: "low" | "medium" | "high"
      project_status: "active" | "completed" | "on_hold"
      task_priority: "low" | "medium" | "high"
      task_status: "todo" | "in_progress" | "in_review" | "done"
      update_status: "pending" | "approved" | "needs_revision" | "rejected"
      user_role: "intern" | "manager" | "director"
    }
    CompositeTypes: { [_ in never]: never }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">
type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends { Row: infer R }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends { Row: infer R }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends { Insert: infer I }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends { Insert: infer I }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends { Update: infer U }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends { Update: infer U }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      blocker_status: ["open", "in_progress", "resolved"],
      blocker_type: ["technical", "access", "dependency", "other"],
      hire_signal: ["strong_hire", "hire", "lean_no", "no_hire"],
      project_priority: ["low", "medium", "high"],
      project_status: ["active", "completed", "on_hold"],
      task_priority: ["low", "medium", "high"],
      task_status: ["todo", "in_progress", "in_review", "done"],
      update_status: ["pending", "approved", "needs_revision", "rejected"],
      user_role: ["intern", "manager", "director"],
    },
  },
} as const
