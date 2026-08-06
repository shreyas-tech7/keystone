export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export interface Database {
  public: {
    Tables: {
      tasks: {
        Row: Task;
        Insert: TaskInsert;
        Update: TaskUpdate;
      };
      task_tags: {
        Row: TaskTag;
        Insert: TaskTagInsert;
        Update: TaskTagUpdate;
      };
      tags: {
        Row: Tag;
        Insert: TagInsert;
        Update: TagUpdate;
      };
      notes: {
        Row: Note;
        Insert: NoteInsert;
        Update: NoteUpdate;
      };
      habits: {
        Row: Habit;
        Insert: HabitInsert;
        Update: HabitUpdate;
      };
      habit_logs: {
        Row: HabitLog;
        Insert: HabitLogInsert;
        Update: HabitLogUpdate;
      };
      goals: {
        Row: Goal;
        Insert: GoalInsert;
        Update: GoalUpdate;
      };
      focus_sessions: {
        Row: FocusSession;
        Insert: FocusSessionInsert;
        Update: FocusSessionUpdate;
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
  };
}

export type TaskStatus = "todo" | "in-progress" | "done";
export type Priority = "low" | "medium" | "high";

export interface Task {
  id: string;
  user_id: string;
  parent_task_id: string | null;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: Priority;
  due_date: string | null;
  recurrence_rule: string | null;
  position: number | null;
  created_at: string;
  completed_at: string | null;
}

export interface TaskInsert {
  id?: string;
  user_id?: string;
  parent_task_id?: string | null;
  title: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: Priority;
  due_date?: string | null;
  recurrence_rule?: string | null;
  position?: number | null;
  created_at?: string;
  completed_at?: string | null;
}

export type TaskUpdate = Partial<TaskInsert>;

export interface TaskTag {
  task_id: string;
  tag_id: string;
}

export type TaskTagInsert = TaskTag;
export type TaskTagUpdate = Partial<TaskTag>;

export interface Tag {
  id: string;
  user_id: string;
  name: string;
  color: string | null;
  created_at: string;
}

export interface TagInsert {
  id?: string;
  user_id?: string;
  name: string;
  color?: string | null;
  created_at?: string;
}

export type TagUpdate = Partial<TagInsert>;

export interface Note {
  id: string;
  user_id: string;
  title: string;
  content: string | null;
  created_at: string;
  updated_at: string;
}

export interface NoteInsert {
  id?: string;
  user_id?: string;
  title: string;
  content?: string | null;
  created_at?: string;
  updated_at?: string;
}

export type NoteUpdate = Partial<NoteInsert>;

export interface Habit {
  id: string;
  user_id: string;
  name: string;
  target_frequency: string;
  created_at: string;
}

export interface HabitInsert {
  id?: string;
  user_id?: string;
  name: string;
  target_frequency?: string;
  created_at?: string;
}

export type HabitUpdate = Partial<HabitInsert>;

export interface HabitLog {
  id: string;
  habit_id: string;
  user_id: string;
  completed_on: string;
}

export interface HabitLogInsert {
  id?: string;
  habit_id: string;
  user_id?: string;
  completed_on: string;
}

export type HabitLogUpdate = Partial<HabitLogInsert>;

export interface Goal {
  id: string;
  user_id: string;
  title: string;
  target_value: number | null;
  current_value: number;
  unit: string | null;
  due_date: string | null;
  created_at: string;
}

export interface GoalInsert {
  id?: string;
  user_id?: string;
  title: string;
  target_value?: number | null;
  current_value?: number;
  unit?: string | null;
  due_date?: string | null;
  created_at?: string;
}

export type GoalUpdate = Partial<GoalInsert>;

export interface FocusSession {
  id: string;
  user_id: string;
  task_id: string | null;
  duration_minutes: number;
  started_at: string;
  ended_at: string | null;
}

export interface FocusSessionInsert {
  id?: string;
  user_id?: string;
  task_id?: string | null;
  duration_minutes: number;
  started_at: string;
  ended_at?: string | null;
}

export type FocusSessionUpdate = Partial<FocusSessionInsert>;

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T] extends { Row: infer R } ? R : never;

export type TablesInsert<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T] extends { Insert: infer I } ? I : never;

export type TablesUpdate<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T] extends { Update: infer U } ? U : never;
