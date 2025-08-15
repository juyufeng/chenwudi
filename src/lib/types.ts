// TypeScript type definitions for the application

export interface UserPreferences {
  automatic_background_sync: boolean;
  detailed_scan: boolean;
  first_launch_done: boolean;
  global_shortcut: string;
  global_shortcut_enabled: boolean;
  show_search_suggestions: boolean;
  launch_at_startup: boolean;
  onboarding_done: boolean;
  show_in_dock: boolean;
  roadmap_survey_answered: boolean;
  parse_pdfs: boolean;
  manual_setup: boolean;
  ai_provider: string;
  siliconflow_token: string;
  bytedance_token: string;
}

export interface DocumentSearchResult {
  id: number;
  source_domain: string;
  created_at: number;
  name: string;
  path: string;
  size: number;
  file_type: string;
  last_modified: number;
  last_opened: number;
  last_synced: number;
  last_parsed: number;
  is_pinned: boolean;
  freceny_rank: number;
  frecency_last_accessed: number;
  comment: string | null;
}

export interface FileTypesDropdown {
  categories: string[];
  items: FileTypes[];
}

export interface FileTypes {
  file_type: string;
  file_type_category: string;
  file_type_allowed: boolean;
  added_by_user: boolean;
}

export interface ParsedDatesUNIX {
  start: string;
  end: string;
  text: string;
}

export interface IgnoreListType {
  id?: number;
  path: string;
  is_folder: boolean;
  ignore_indexing: boolean;
}

export interface Base64ImageObject {
  id: string;
  data: string;
  name: string;
  path: string;
  base64: string;
}

// Prompt management types
export interface PromptTemplate {
  id: string;
  title: string;
  description: string;
  content: string;
  theme: string;
  medium: string;
  tags: string[];
  is_favorite: boolean;
  created_at: number;
  updated_at: number;
}

export interface PromptExample {
  id: string;
  title: string;
  description: string;
  content: string;
  theme: string;
  medium: string;
  tags: string[];
  is_favorite: boolean;
  created_at: number;
  updated_at: number;
}