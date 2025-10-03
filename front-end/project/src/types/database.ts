export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      scans: {
        Row: {
          id: string
          external_id: string | null
          status: string
          mode: string
          created_at: string
          updated_at: string
          counts: Json
        }
        Insert: {
          id?: string
          external_id?: string | null
          status?: string
          mode?: string
          created_at?: string
          updated_at?: string
          counts?: Json
        }
        Update: {
          id?: string
          external_id?: string | null
          status?: string
          mode?: string
          created_at?: string
          updated_at?: string
          counts?: Json
        }
      }
      targets: {
        Row: {
          id: string
          scan_id: string | null
          kind: string
          engine: string | null
          host: string
          port: number | null
          meta: Json
          created_at: string
        }
        Insert: {
          id?: string
          scan_id?: string | null
          kind: string
          engine?: string | null
          host: string
          port?: number | null
          meta?: Json
          created_at?: string
        }
        Update: {
          id?: string
          scan_id?: string | null
          kind?: string
          engine?: string | null
          host?: string
          port?: number | null
          meta?: Json
          created_at?: string
        }
      }
      tasks: {
        Row: {
          id: string
          scan_id: string | null
          target_id: string | null
          external_id: string | null
          checker: string
          status: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          scan_id?: string | null
          target_id?: string | null
          external_id?: string | null
          checker: string
          status?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          scan_id?: string | null
          target_id?: string | null
          external_id?: string | null
          checker?: string
          status?: string
          created_at?: string
          updated_at?: string
        }
      }
      findings: {
        Row: {
          id: string
          task_id: string | null
          scan_id: string | null
          external_id: string | null
          severity: string
          title: string
          description: string | null
          evidence: Json | null
          recommendation: string | null
          created_at: string
        }
        Insert: {
          id?: string
          task_id?: string | null
          scan_id?: string | null
          external_id?: string | null
          severity: string
          title: string
          description?: string | null
          evidence?: Json | null
          recommendation?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          task_id?: string | null
          scan_id?: string | null
          external_id?: string | null
          severity?: string
          title?: string
          description?: string | null
          evidence?: Json | null
          recommendation?: string | null
          created_at?: string
        }
      }
    }
  }
}
