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
      exercise_aliases: {
        Row: {
          alias: string
          created_at: string
          exercise_id: string
          id: string
          last_used_at: string
          profile_id: string
          use_count: number
        }
        Insert: {
          alias: string
          created_at?: string
          exercise_id: string
          id?: string
          last_used_at?: string
          profile_id: string
          use_count?: number
        }
        Update: {
          alias?: string
          created_at?: string
          exercise_id?: string
          id?: string
          last_used_at?: string
          profile_id?: string
          use_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "exercise_aliases_exercise_id_fkey"
            columns: ["exercise_id"]
            isOneToOne: false
            referencedRelation: "exercises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exercise_aliases_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      exercises: {
        Row: {
          category: string
          created_at: string
          description: string | null
          equipment: string | null
          force: Database["public"]["Enums"]["force_type"] | null
          id: string
          input_type: Database["public"]["Enums"]["exercise_input_type"]
          instructions: string[]
          level: Database["public"]["Enums"]["level_type"]
          mechanic: Database["public"]["Enums"]["mechanic_type"] | null
          name: string
          primary_muscles: string[]
          profile_id: string | null
          secondary_muscles: string[]
          slug: string | null
          tips: string[] | null
          updated_at: string
        }
        Insert: {
          category: string
          created_at?: string
          description?: string | null
          equipment?: string | null
          force?: Database["public"]["Enums"]["force_type"] | null
          id?: string
          input_type?: Database["public"]["Enums"]["exercise_input_type"]
          instructions: string[]
          level: Database["public"]["Enums"]["level_type"]
          mechanic?: Database["public"]["Enums"]["mechanic_type"] | null
          name: string
          primary_muscles: string[]
          profile_id?: string | null
          secondary_muscles: string[]
          slug?: string | null
          tips?: string[] | null
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          equipment?: string | null
          force?: Database["public"]["Enums"]["force_type"] | null
          id?: string
          input_type?: Database["public"]["Enums"]["exercise_input_type"]
          instructions?: string[]
          level?: Database["public"]["Enums"]["level_type"]
          mechanic?: Database["public"]["Enums"]["mechanic_type"] | null
          name?: string
          primary_muscles?: string[]
          profile_id?: string | null
          secondary_muscles?: string[]
          slug?: string | null
          tips?: string[] | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "exercises_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      folders: {
        Row: {
          created_at: string
          id: string
          name: string
          order: number
          profile_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          order: number
          profile_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          order?: number
          profile_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "folders_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          id: string
          image_url: string | null
          preferred_distance_unit: Database["public"]["Enums"]["distance_unit_type"]
          preferred_weight_unit: Database["public"]["Enums"]["weight_unit_type"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          display_name?: string | null
          id: string
          image_url?: string | null
          preferred_distance_unit?: Database["public"]["Enums"]["distance_unit_type"]
          preferred_weight_unit?: Database["public"]["Enums"]["weight_unit_type"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          id?: string
          image_url?: string | null
          preferred_distance_unit?: Database["public"]["Enums"]["distance_unit_type"]
          preferred_weight_unit?: Database["public"]["Enums"]["weight_unit_type"]
          updated_at?: string
        }
        Relationships: []
      }
      template_exercise_sets: {
        Row: {
          created_at: string
          distance: number | null
          distance_unit:
            | Database["public"]["Enums"]["distance_unit_type"]
            | null
          duration_sec: number | null
          id: string
          order: number
          reps: number | null
          template_exercise_id: string
          updated_at: string
          weight: number | null
          weight_unit: Database["public"]["Enums"]["weight_unit_type"] | null
        }
        Insert: {
          created_at?: string
          distance?: number | null
          distance_unit?:
            | Database["public"]["Enums"]["distance_unit_type"]
            | null
          duration_sec?: number | null
          id?: string
          order: number
          reps?: number | null
          template_exercise_id: string
          updated_at?: string
          weight?: number | null
          weight_unit?: Database["public"]["Enums"]["weight_unit_type"] | null
        }
        Update: {
          created_at?: string
          distance?: number | null
          distance_unit?:
            | Database["public"]["Enums"]["distance_unit_type"]
            | null
          duration_sec?: number | null
          id?: string
          order?: number
          reps?: number | null
          template_exercise_id?: string
          updated_at?: string
          weight?: number | null
          weight_unit?: Database["public"]["Enums"]["weight_unit_type"] | null
        }
        Relationships: [
          {
            foreignKeyName: "template_exercise_sets_template_exercise_id_fkey"
            columns: ["template_exercise_id"]
            isOneToOne: false
            referencedRelation: "template_exercises"
            referencedColumns: ["id"]
          },
        ]
      }
      template_exercises: {
        Row: {
          created_at: string
          exercise_id: string
          id: string
          order: number
          template_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          exercise_id: string
          id?: string
          order: number
          template_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          exercise_id?: string
          id?: string
          order?: number
          template_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "template_exercises_exercise_id_fkey"
            columns: ["exercise_id"]
            isOneToOne: false
            referencedRelation: "exercises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "template_exercises_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "templates"
            referencedColumns: ["id"]
          },
        ]
      }
      templates: {
        Row: {
          created_at: string
          description: string | null
          folder_id: string | null
          id: string
          name: string
          order: number
          profile_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          folder_id?: string | null
          id?: string
          name: string
          order: number
          profile_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          folder_id?: string | null
          id?: string
          name?: string
          order?: number
          profile_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "templates_folder_id_fkey"
            columns: ["folder_id"]
            isOneToOne: false
            referencedRelation: "folders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "templates_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      workout_exercise_sets: {
        Row: {
          completed_at: string | null
          created_at: string
          distance: number | null
          distance_unit:
            | Database["public"]["Enums"]["distance_unit_type"]
            | null
          duration_sec: number | null
          id: string
          order: number
          reps: number | null
          updated_at: string
          weight: number | null
          weight_unit: Database["public"]["Enums"]["weight_unit_type"] | null
          workout_exercise_id: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          distance?: number | null
          distance_unit?:
            | Database["public"]["Enums"]["distance_unit_type"]
            | null
          duration_sec?: number | null
          id?: string
          order: number
          reps?: number | null
          updated_at?: string
          weight?: number | null
          weight_unit?: Database["public"]["Enums"]["weight_unit_type"] | null
          workout_exercise_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          distance?: number | null
          distance_unit?:
            | Database["public"]["Enums"]["distance_unit_type"]
            | null
          duration_sec?: number | null
          id?: string
          order?: number
          reps?: number | null
          updated_at?: string
          weight?: number | null
          weight_unit?: Database["public"]["Enums"]["weight_unit_type"] | null
          workout_exercise_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workout_exercise_sets_workout_exercise_id_fkey"
            columns: ["workout_exercise_id"]
            isOneToOne: false
            referencedRelation: "workout_exercises"
            referencedColumns: ["id"]
          },
        ]
      }
      workout_exercises: {
        Row: {
          created_at: string
          exercise_id: string
          id: string
          notes: string | null
          order: number
          updated_at: string
          workout_id: string
        }
        Insert: {
          created_at?: string
          exercise_id: string
          id?: string
          notes?: string | null
          order: number
          updated_at?: string
          workout_id: string
        }
        Update: {
          created_at?: string
          exercise_id?: string
          id?: string
          notes?: string | null
          order?: number
          updated_at?: string
          workout_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workout_exercises_exercise_id_fkey"
            columns: ["exercise_id"]
            isOneToOne: false
            referencedRelation: "exercises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workout_exercises_workout_id_fkey"
            columns: ["workout_id"]
            isOneToOne: false
            referencedRelation: "workouts"
            referencedColumns: ["id"]
          },
        ]
      }
      workouts: {
        Row: {
          completed_at: string | null
          created_at: string
          id: string
          notes: string | null
          profile_id: string
          started_at: string
          template_id: string | null
          updated_at: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          profile_id: string
          started_at?: string
          template_id?: string | null
          updated_at?: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          profile_id?: string
          started_at?: string
          template_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "workouts_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workouts_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "templates"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      distance_unit_type: "km" | "mi" | "m"
      exercise_input_type:
        | "weight_reps"
        | "reps_only"
        | "duration"
        | "distance_duration"
        | "weight_duration"
      force_type: "pull" | "push" | "static"
      level_type: "beginner" | "intermediate" | "expert"
      mechanic_type: "compound" | "isolation"
      muscle_type:
        | "abdominals"
        | "hamstrings"
        | "adductors"
        | "quadriceps"
        | "biceps"
        | "shoulders"
        | "chest"
        | "middle_back"
        | "calves"
        | "glutes"
        | "lower_back"
        | "lats"
        | "triceps"
        | "traps"
        | "forearms"
        | "neck"
        | "abductors"
      weight_unit_type: "kg" | "lbs"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      distance_unit_type: ["km", "mi", "m"],
      exercise_input_type: [
        "weight_reps",
        "reps_only",
        "duration",
        "distance_duration",
        "weight_duration",
      ],
      force_type: ["pull", "push", "static"],
      level_type: ["beginner", "intermediate", "expert"],
      mechanic_type: ["compound", "isolation"],
      muscle_type: [
        "abdominals",
        "hamstrings",
        "adductors",
        "quadriceps",
        "biceps",
        "shoulders",
        "chest",
        "middle_back",
        "calves",
        "glutes",
        "lower_back",
        "lats",
        "triceps",
        "traps",
        "forearms",
        "neck",
        "abductors",
      ],
      weight_unit_type: ["kg", "lbs"],
    },
  },
} as const
