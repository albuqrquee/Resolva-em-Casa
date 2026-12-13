export type AuthorizedEmailStatus = 'active' | 'revoked';
export type AuthorizedEmailSource = 'cakto' | 'manual';

export interface AuthorizedEmailRecord {
  id: string;
  email: string;
  buyer_name: string;
  cakto_order_id: string | null;
  source: AuthorizedEmailSource;
  status: AuthorizedEmailStatus;
  released_at: string;
}

export type HomeVoltage = '127V' | '220V' | 'Bivolt';

export interface HomeInventory {
  ac_model: string;
  shower_type: string;
  washer_brand: string;
  extra_notes: string;
}

export interface UserProfile {
  id: string;
  email: string;
  display_name: string;
  home_voltage: HomeVoltage;
  water_shutoff_note: string;
  breaker_note: string;
  inventory: HomeInventory;
  created_at: string;
  updated_at: string;
}

export interface AccountRepairRecord {
  user_id: string;
  guide_id: string;
  completed: boolean;
  favorite: boolean;
  notes: string;
  completed_at: string | null;
}

export interface AccountLessonRecord {
  user_id: string;
  lesson_id: string;
  completed: boolean;
  completed_at: string | null;
}

export interface AccountMaintenanceRecord {
  user_id: string;
  task_id: string;
  last_completed_at: string | null;
  completions: number;
}

export interface AccountToolboxRecord {
  user_id: string;
  tool_id: string;
  owned: boolean;
}

export interface AccountDiagnosticRecord {
  id: string;
  user_id: string;
  diagnosis_title: string;
  diagnosis_summary: string;
  risk_level: string;
  risk_score: number;
  created_at: string;
}

export interface AccountDataBundle {
  profile: UserProfile;
  repairs: Record<string, AccountRepairRecord>;
  lessons: Record<string, AccountLessonRecord>;
  maintenance: Record<string, AccountMaintenanceRecord>;
  toolbox: Record<string, AccountToolboxRecord>;
  diagnostics: AccountDiagnosticRecord[];
}

export interface PublicSupportConfig {
  supportWhatsapp: string;
  supportEmail: string;
  supabaseConnected: boolean;
}

export interface SupportMessageRecord {
  id: string;
  sender_name: string;
  sender_email: string;
  message: string;
  status: 'open' | 'resolved';
  created_at: string;
}

export interface CaktoWebhookLogRecord {
  id: string;
  event_type: string;
  buyer_email: string;
  buyer_name: string;
  cakto_order_id: string | null;
  action_taken: string;
  status_code: number;
  received_at: string;
}

export interface SellerSettingsPublic {
  supportWhatsapp: string;
  supportEmail: string;
  welcomeTemplate: string;
  ownerEmail: string;
  supabaseConnected: boolean;
  webhookSecretConfigured: boolean;
}

export interface SellerDashboardData {
  settings: SellerSettingsPublic;
  buyers: AuthorizedEmailRecord[];
  supportMessages: SupportMessageRecord[];
  webhookLogs: CaktoWebhookLogRecord[];
}

export interface AuthVerificationResult {
  authorized: boolean;
  message: string;
  token?: string;
  isOwner?: boolean;
  profile?: UserProfile;
}
