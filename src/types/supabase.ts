// Supabase Database TypeScript definitions for Denter platform

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = 'super_admin' | 'delegate';
export type UserStatus = 'pending' | 'active' | 'rejected';
export type SessionType = 'tp' | 'td' | 'lecture' | 'exam';
export type SessionStatus = 'upcoming' | 'ongoing' | 'completed';
export type NotificationType = 'alert' | 'warning' | 'info';

export type UserProfile = {
  id: string;
  email: string;
  full_name: string | null;
  role: UserRole;
  status: UserStatus;
  created_at: string;
  updated_at: string;
};

export type Group = {
  id: string;
  code: string;
  name: string;
  created_at: string;
  updated_at: string;
};

export type Professor = {
  id: string;
  name: string;
  department: string;
  created_at: string;
  updated_at: string;
};

export type Location = {
  id: string;
  name: string;
  created_at: string;
  updated_at: string;
};

export type Session = {
  id: string;
  code: string;
  title: string;
  type: SessionType;
  start_time: string;
  end_time: string;
  location_id: string | null;
  professor_id: string | null;
  description: string | null;
  materials_needed: string | null;
  status: SessionStatus;
  created_at: string;
  updated_at: string;
};

export type SessionGroup = {
  session_id: string;
  group_id: string;
};

export type Notification = {
  id: string;
  type: NotificationType;
  badge: string;
  title: string;
  details: string;
  is_important: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type RpcScheduleStreamItem = {
  id: string;
  code: string;
  title: string;
  type: SessionType;
  start_time: string;
  end_time: string;
  description: string | null;
  materials_needed: string | null;
  status: SessionStatus;
  created_at: string;
  updated_at: string;
  location_id: string | null;
  location_name: string | null;
  professor_id: string | null;
  professor_name: string | null;
  professor_department: string | null;
  groups: string[];
};

export type Database = {
  public: {
    Tables: {
      user_profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          role: UserRole;
          status: UserStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          role?: UserRole;
          status?: UserStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string | null;
          role?: UserRole;
          status?: UserStatus;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_profiles_id_fkey";
            columns: ["id"];
            isOneToOne: true;
            referencedRelation: "users";
            referencedColumns: ["id"];
          }
        ];
      };
      groups: {
        Row: {
          id: string;
          code: string;
          name: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          code: string;
          name: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          code?: string;
          name?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      professors: {
        Row: {
          id: string;
          name: string;
          department: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          department: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          department?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      locations: {
        Row: {
          id: string;
          name: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      sessions: {
        Row: {
          id: string;
          code: string;
          title: string;
          type: SessionType;
          start_time: string;
          end_time: string;
          location_id: string | null;
          professor_id: string | null;
          description: string | null;
          materials_needed: string | null;
          status: SessionStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          code?: string;
          title: string;
          type: SessionType;
          start_time: string;
          end_time: string;
          location_id?: string | null;
          professor_id?: string | null;
          description?: string | null;
          materials_needed?: string | null;
          status?: SessionStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          code?: string;
          title?: string;
          type?: SessionType;
          start_time?: string;
          end_time?: string;
          location_id?: string | null;
          professor_id?: string | null;
          description?: string | null;
          materials_needed?: string | null;
          status?: SessionStatus;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "sessions_location_id_fkey";
            columns: ["location_id"];
            isOneToOne: false;
            referencedRelation: "locations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "sessions_professor_id_fkey";
            columns: ["professor_id"];
            isOneToOne: false;
            referencedRelation: "professors";
            referencedColumns: ["id"];
          }
        ];
      };
      session_groups: {
        Row: {
          session_id: string;
          group_id: string;
        };
        Insert: {
          session_id: string;
          group_id: string;
        };
        Update: {
          session_id?: string;
          group_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "session_groups_session_id_fkey";
            columns: ["session_id"];
            isOneToOne: false;
            referencedRelation: "sessions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "session_groups_group_id_fkey";
            columns: ["group_id"];
            isOneToOne: false;
            referencedRelation: "groups";
            referencedColumns: ["id"];
          }
        ];
      };
      notifications: {
        Row: {
          id: string;
          type: NotificationType;
          badge: string;
          title: string;
          details: string;
          is_important: boolean;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          type?: NotificationType;
          badge: string;
          title: string;
          details: string;
          is_important?: boolean;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          type?: NotificationType;
          badge?: string;
          title?: string;
          details?: string;
          is_important?: boolean;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      get_schedule_stream: {
        Args: {
          p_group_code?: string | null;
        };
        Returns: RpcScheduleStreamItem[];
      };
      is_active_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
    };
    Enums: {
      user_role: UserRole;
      user_status: UserStatus;
      session_type: SessionType;
      session_status: SessionStatus;
      notification_type: NotificationType;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
