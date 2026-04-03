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
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      alergias_paciente: {
        Row: {
          creado_en: string | null
          id: string
          notas: string | null
          paciente_id: string
          severidad: string | null
          sustancia: string
          tipo: string | null
        }
        Insert: {
          creado_en?: string | null
          id?: string
          notas?: string | null
          paciente_id: string
          severidad?: string | null
          sustancia: string
          tipo?: string | null
        }
        Update: {
          creado_en?: string | null
          id?: string
          notas?: string | null
          paciente_id?: string
          severidad?: string | null
          sustancia?: string
          tipo?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "alergias_paciente_paciente_id_fkey"
            columns: ["paciente_id"]
            isOneToOne: false
            referencedRelation: "pacientes"
            referencedColumns: ["id"]
          },
        ]
      }
      antecedentes_patologicos: {
        Row: {
          condicion: string
          creado_en: string | null
          id: string
          observaciones: string | null
          paciente_id: string
          pariente: string | null
          tipo: string
        }
        Insert: {
          condicion: string
          creado_en?: string | null
          id?: string
          observaciones?: string | null
          paciente_id: string
          pariente?: string | null
          tipo: string
        }
        Update: {
          condicion?: string
          creado_en?: string | null
          id?: string
          observaciones?: string | null
          paciente_id?: string
          pariente?: string | null
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "antecedentes_patologicos_paciente_id_fkey"
            columns: ["paciente_id"]
            isOneToOne: false
            referencedRelation: "pacientes"
            referencedColumns: ["id"]
          },
        ]
      }
      citas: {
        Row: {
          creado_en: string | null
          duracion_minutos: number | null
          estado: string | null
          fecha_programada: string
          id: number
          medico_id: string | null
          motivo_consulta: string | null
          notas_previas: string | null
          paciente_id: string | null
        }
        Insert: {
          creado_en?: string | null
          duracion_minutos?: number | null
          estado?: string | null
          fecha_programada: string
          id?: number
          medico_id?: string | null
          motivo_consulta?: string | null
          notas_previas?: string | null
          paciente_id?: string | null
        }
        Update: {
          creado_en?: string | null
          duracion_minutos?: number | null
          estado?: string | null
          fecha_programada?: string
          id?: number
          medico_id?: string | null
          motivo_consulta?: string | null
          notas_previas?: string | null
          paciente_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "citas_medico_id_fkey"
            columns: ["medico_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "citas_paciente_id_fkey"
            columns: ["paciente_id"]
            isOneToOne: false
            referencedRelation: "pacientes"
            referencedColumns: ["id"]
          },
        ]
      }
      medicacion_permanente: {
        Row: {
          activo: boolean | null
          creado_en: string | null
          dosis: string | null
          frecuencia: string | null
          id: string
          indicacion: string | null
          medicamento: string
          paciente_id: string
        }
        Insert: {
          activo?: boolean | null
          creado_en?: string | null
          dosis?: string | null
          frecuencia?: string | null
          id?: string
          indicacion?: string | null
          medicamento: string
          paciente_id: string
        }
        Update: {
          activo?: boolean | null
          creado_en?: string | null
          dosis?: string | null
          frecuencia?: string | null
          id?: string
          indicacion?: string | null
          medicamento?: string
          paciente_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "medicacion_permanente_paciente_id_fkey"
            columns: ["paciente_id"]
            isOneToOne: false
            referencedRelation: "pacientes"
            referencedColumns: ["id"]
          },
        ]
      }
      mensajes: {
        Row: {
          asunto: string | null
          contenido: string
          creado_en: string | null
          id: number
          leido: boolean | null
          receptor_id: string | null
          remitente_id: string | null
        }
        Insert: {
          asunto?: string | null
          contenido: string
          creado_en?: string | null
          id?: number
          leido?: boolean | null
          receptor_id?: string | null
          remitente_id?: string | null
        }
        Update: {
          asunto?: string | null
          contenido?: string
          creado_en?: string | null
          id?: number
          leido?: boolean | null
          receptor_id?: string | null
          remitente_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mensajes_receptor_id_fkey"
            columns: ["receptor_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mensajes_remitente_id_fkey"
            columns: ["remitente_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      pacientes: {
        Row: {
          apellido: string
          cedula: string
          contacto_emergencia_nombre: string | null
          contacto_emergencia_telefono: string | null
          creado_en: string | null
          direccion: string | null
          email: string | null
          fecha_nacimiento: string
          genero: string | null
          id: string
          nombre: string
          peso_kg: number | null
          talla_cm: number | null
          telefono: string | null
          tipo_sangre: string | null
        }
        Insert: {
          apellido: string
          cedula: string
          contacto_emergencia_nombre?: string | null
          contacto_emergencia_telefono?: string | null
          creado_en?: string | null
          direccion?: string | null
          email?: string | null
          fecha_nacimiento: string
          genero?: string | null
          id?: string
          nombre: string
          peso_kg?: number | null
          talla_cm?: number | null
          telefono?: string | null
          tipo_sangre?: string | null
        }
        Update: {
          apellido?: string
          cedula?: string
          contacto_emergencia_nombre?: string | null
          contacto_emergencia_telefono?: string | null
          creado_en?: string | null
          direccion?: string | null
          email?: string | null
          fecha_nacimiento?: string
          genero?: string | null
          id?: string
          nombre?: string
          peso_kg?: number | null
          talla_cm?: number | null
          telefono?: string | null
          tipo_sangre?: string | null
        }
        Relationships: []
      }
      recetas_items: {
        Row: {
          dosis: string | null
          duracion: string | null
          frecuencia: string | null
          id: string
          instrucciones: string | null
          medicamento: string
          receta_id: string
        }
        Insert: {
          dosis?: string | null
          duracion?: string | null
          frecuencia?: string | null
          id?: string
          instrucciones?: string | null
          medicamento: string
          receta_id: string
        }
        Update: {
          dosis?: string | null
          duracion?: string | null
          frecuencia?: string | null
          id?: string
          instrucciones?: string | null
          medicamento?: string
          receta_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "recetas_items_receta_id_fkey"
            columns: ["receta_id"]
            isOneToOne: false
            referencedRelation: "recetas_medicas"
            referencedColumns: ["id"]
          },
        ]
      }
      recetas_medicas: {
        Row: {
          fecha_emision: string | null
          id: string
          indicaciones_generales: string | null
          medico_id: string | null
          paciente_id: string
          revision_id: string | null
        }
        Insert: {
          fecha_emision?: string | null
          id?: string
          indicaciones_generales?: string | null
          medico_id?: string | null
          paciente_id: string
          revision_id?: string | null
        }
        Update: {
          fecha_emision?: string | null
          id?: string
          indicaciones_generales?: string | null
          medico_id?: string | null
          paciente_id?: string
          revision_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "recetas_medicas_medico_id_fkey"
            columns: ["medico_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recetas_medicas_paciente_id_fkey"
            columns: ["paciente_id"]
            isOneToOne: false
            referencedRelation: "pacientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recetas_medicas_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: false
            referencedRelation: "revisiones_medicas"
            referencedColumns: ["id"]
          },
        ]
      }
      revisiones_medicas: {
        Row: {
          cita_id: number | null
          creado_en: string | null
          diagnostico: string
          fecha_revision: string | null
          id: string
          medico_id: string | null
          motivo_ingreso: string
          observaciones: string | null
          paciente_id: string | null
          sintomas: string
          tratamiento: string
        }
        Insert: {
          cita_id?: number | null
          creado_en?: string | null
          diagnostico: string
          fecha_revision?: string | null
          id?: string
          medico_id?: string | null
          motivo_ingreso: string
          observaciones?: string | null
          paciente_id?: string | null
          sintomas: string
          tratamiento: string
        }
        Update: {
          cita_id?: number | null
          creado_en?: string | null
          diagnostico?: string
          fecha_revision?: string | null
          id?: string
          medico_id?: string | null
          motivo_ingreso?: string
          observaciones?: string | null
          paciente_id?: string | null
          sintomas?: string
          tratamiento?: string
        }
        Relationships: [
          {
            foreignKeyName: "revisiones_medicas_cita_id_fkey"
            columns: ["cita_id"]
            isOneToOne: false
            referencedRelation: "citas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "revisiones_medicas_medico_id_fkey"
            columns: ["medico_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "revisiones_medicas_paciente_id_fkey"
            columns: ["paciente_id"]
            isOneToOne: false
            referencedRelation: "pacientes"
            referencedColumns: ["id"]
          },
        ]
      }
      roles: {
        Row: {
          id: number
          nombre: string
        }
        Insert: {
          id?: number
          nombre: string
        }
        Update: {
          id?: number
          nombre?: string
        }
        Relationships: []
      }
      signos_vitales: {
        Row: {
          fecha_toma: string | null
          frecuencia_cardiaca: number | null
          frecuencia_respiratoria: number | null
          id: string
          paciente_id: string
          peso_kg: number | null
          presion_diastolica: number | null
          presion_sistolica: number | null
          revision_id: string | null
          saturacion_oxigeno: number | null
          talla_cm: number | null
          temperatura: number | null
        }
        Insert: {
          fecha_toma?: string | null
          frecuencia_cardiaca?: number | null
          frecuencia_respiratoria?: number | null
          id?: string
          paciente_id: string
          peso_kg?: number | null
          presion_diastolica?: number | null
          presion_sistolica?: number | null
          revision_id?: string | null
          saturacion_oxigeno?: number | null
          talla_cm?: number | null
          temperatura?: number | null
        }
        Update: {
          fecha_toma?: string | null
          frecuencia_cardiaca?: number | null
          frecuencia_respiratoria?: number | null
          id?: string
          paciente_id?: string
          peso_kg?: number | null
          presion_diastolica?: number | null
          presion_sistolica?: number | null
          revision_id?: string | null
          saturacion_oxigeno?: number | null
          talla_cm?: number | null
          temperatura?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "signos_vitales_paciente_id_fkey"
            columns: ["paciente_id"]
            isOneToOne: false
            referencedRelation: "pacientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "signos_vitales_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: false
            referencedRelation: "revisiones_medicas"
            referencedColumns: ["id"]
          },
        ]
      }
      usuarios: {
        Row: {
          activo: boolean | null
          cedula: string
          correo: string
          creado_en: string | null
          especialidad: string | null
          id: string
          nombre_completo: string
          rol_id: number | null
          telefono: string | null
        }
        Insert: {
          activo?: boolean | null
          cedula: string
          correo: string
          creado_en?: string | null
          especialidad?: string | null
          id: string
          nombre_completo: string
          rol_id?: number | null
          telefono?: string | null
        }
        Update: {
          activo?: boolean | null
          cedula?: string
          correo?: string
          creado_en?: string | null
          especialidad?: string | null
          id?: string
          nombre_completo?: string
          rol_id?: number | null
          telefono?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "usuarios_rol_id_fkey"
            columns: ["rol_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_confirm_user: { Args: { user_id: string }; Returns: undefined }
      admin_create_user: {
        Args: {
          p_cedula: string
          p_email: string
          p_especialidad?: string
          p_nombre_completo: string
          p_password: string
          p_rol_id?: number
          p_telefono?: string
        }
        Returns: string
      }
      admin_delete_user: { Args: { user_id: string }; Returns: undefined }
      es_admin: { Args: never; Returns: boolean }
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
    Enums: {},
  },
} as const
