import crypto from 'node:crypto';
import type {
  AccountDataBundle,
  AccountDiagnosticRecord,
  AuthorizedEmailRecord,
  CaktoWebhookLogRecord,
  HomeInventory,
  HomeVoltage,
  PublicSupportConfig,
  SellerDashboardData,
  SupportMessageRecord,
  UserProfile,
} from '../src/lib/supabase/types.ts';

export interface SupabaseEnv {
  url: string;
  serviceKey: string;
  connected: boolean;
}

export function getSupabaseEnv(): SupabaseEnv {
  const rawUrl = (process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL ?? '')
    .trim()
    .replace(/^['"]|['"]$/g, '')
    .trim();
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? '')
    .trim()
    .replace(/^['"]|['"]$/g, '')
    .trim();

  let cleanOrigin = rawUrl.replace(/\/+$/, '');
  if (cleanOrigin) {
    try {
      const parsed = new URL(cleanOrigin);
      cleanOrigin = parsed.origin;
    } catch {
      cleanOrigin = cleanOrigin.replace(/\/rest\/v1.*$/i, '').replace(/\/+$/, '');
    }
  }

  return {
    url: cleanOrigin,
    serviceKey,
    connected: Boolean(cleanOrigin && serviceKey),
  };
}

export function getOwnerEmail(): string {
  const raw = (process.env.OWNER_EMAIL ?? '')
    .trim()
    .replace(/^['"]|['"]$/g, '')
    .trim()
    .toLowerCase();
  return raw || 'danielalbuquerquedamasceno@gmail.com';
}

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function buildUserId(email: string): string {
  const digest = crypto.createHash('sha256').update(normalizeEmail(email)).digest('hex');
  return `usr_${digest.slice(0, 20)}`;
}

function deriveDisplayName(email: string): string {
  const local = email.split('@')[0] ?? 'Morador';
  const first = local.replace(/[._-]+/g, ' ').trim().split(' ')[0] ?? 'Morador';
  return first ? first.charAt(0).toUpperCase() + first.slice(1) : 'Morador';
}

export function hashPin(pin: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(pin, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPinHash(pin: string, storedHash: string): boolean {
  const [salt, hex] = storedHash.split(':');
  if (!salt || !hex) return false;
  const candidate = crypto.scryptSync(pin, salt, 64);
  const expected = Buffer.from(hex, 'hex');
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

export function timingSafeEqualStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

/* --------------------- SUPABASE REST CLIENT --------------------- */

async function sbRequest<T>(
  tablePath: string,
  options: {
    method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
    body?: unknown;
    prefer?: string;
  } = {}
): Promise<T> {
  const { url, serviceKey, connected } = getSupabaseEnv();
  if (!connected) {
    throw new Error('Supabase server credentials are not configured.');
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    apikey: serviceKey,
  };
  if (serviceKey.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${serviceKey}`;
  }
  if (options.prefer) {
    headers.Prefer = options.prefer;
  }

  const res = await fetch(`${url}/rest/v1/${tablePath}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    let urlPath = '';
    try {
      urlPath = new URL(url).pathname;
    } catch {
      urlPath = 'invalid-url';
    }
    throw new Error(`Supabase REST (${res.status}) [urlPath=${urlPath}, path=${tablePath}]: ${errText}`);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const text = await res.text();
  if (!text) return undefined as T;
  return JSON.parse(text) as T;
}

/* --------------------- IN-MEMORY PREVIEW STORE --------------------- */

interface MemorySellerState {
  ownerPinHash: string | null;
  supportWhatsapp: string;
  supportEmail: string;
  welcomeTemplate: string;
}

const DEFAULT_WELCOME_TEMPLATE =
  'Olá, {{nome}}! Seu acesso ao Resolve em Casa foi liberado. Entre no app usando o e-mail {{email}} (sem cobrança dentro do aplicativo). Se precisar de ajuda, fale com nosso suporte!';

const memoryAuthorizedEmails = new Map<string, AuthorizedEmailRecord>([
  [
    getOwnerEmail(),
    {
      id: 'seed-owner',
      email: getOwnerEmail(),
      buyer_name: 'Dono do App',
      cakto_order_id: 'OWNER-ADMIN',
      source: 'manual',
      status: 'active',
      released_at: '2026-12-01T10:00:00.000Z',
    },
  ],
  [
    'cliente@resolveemcasa.com.br',
    {
      id: 'seed-buyer-1',
      email: 'cliente@resolveemcasa.com.br',
      buyer_name: 'Carlos Silva',
      cakto_order_id: 'CAKTO-10482',
      source: 'cakto',
      status: 'active',
      released_at: '2026-12-05T14:30:00.000Z',
    },
  ],
]);

const memoryAccounts = new Map<string, AccountDataBundle>();
const memorySupportMessages: SupportMessageRecord[] = [];
const memoryWebhookLogs: CaktoWebhookLogRecord[] = [];
const memorySeller: MemorySellerState = {
  ownerPinHash: null,
  supportWhatsapp: '',
  supportEmail: getOwnerEmail(),
  welcomeTemplate: DEFAULT_WELCOME_TEMPLATE,
};

function createEmptyAccountBundle(email: string, userId: string): AccountDataBundle {
  const now = new Date().toISOString();
  return {
    profile: {
      id: userId,
      email,
      display_name: deriveDisplayName(email),
      home_voltage: '127V',
      water_shutoff_note: '',
      breaker_note: '',
      inventory: {
        ac_model: '',
        shower_type: '',
        washer_brand: '',
        extra_notes: '',
      },
      created_at: now,
      updated_at: now,
    },
    repairs: {},
    lessons: {},
    maintenance: {},
    toolbox: {},
    diagnostics: [],
  };
}

function getOrCreateMemoryAccount(email: string, userId: string): AccountDataBundle {
  const existing = memoryAccounts.get(userId);
  if (existing) return existing;
  const created = createEmptyAccountBundle(email, userId);
  memoryAccounts.set(userId, created);
  return created;
}

/* --------------------- UNIFIED STORE OPERATIONS --------------------- */

export const serverStore = {
  async getPublicSupportConfig(): Promise<PublicSupportConfig> {
    const { connected } = getSupabaseEnv();
    if (!connected) {
      return {
        supportWhatsapp: memorySeller.supportWhatsapp,
        supportEmail: memorySeller.supportEmail,
        supabaseConnected: false,
      };
    }

    const rows = await sbRequest<
      Array<{ support_whatsapp: string; support_email: string }>
    >('seller_settings?id=eq.default&select=support_whatsapp,support_email').catch(() => []);

    return {
      supportWhatsapp: rows[0]?.support_whatsapp ?? '',
      supportEmail: rows[0]?.support_email ?? getOwnerEmail(),
      supabaseConnected: true,
    };
  },

  async createSupportMessage(input: {
    senderName: string;
    senderEmail: string;
    message: string;
  }): Promise<SupportMessageRecord> {
    const { connected } = getSupabaseEnv();
    if (!connected) {
      const record: SupportMessageRecord = {
        id: crypto.randomUUID(),
        sender_name: input.senderName,
        sender_email: input.senderEmail,
        message: input.message,
        status: 'open',
        created_at: new Date().toISOString(),
      };
      memorySupportMessages.unshift(record);
      return record;
    }

    const rows = await sbRequest<SupportMessageRecord[]>('support_messages', {
      method: 'POST',
      prefer: 'return=representation',
      body: {
        sender_name: input.senderName,
        sender_email: input.senderEmail,
        message: input.message,
        status: 'open',
      },
    });
    return rows[0];
  },

  async checkEmailAuthorized(rawEmail: string): Promise<AuthorizedEmailRecord | null> {
    const email = normalizeEmail(rawEmail);
    const ownerEmail = getOwnerEmail();
    const isOwner = Boolean(ownerEmail && email === ownerEmail);
    const { connected } = getSupabaseEnv();

    if (!connected) {
      const rec = memoryAuthorizedEmails.get(email);
      if (isOwner) {
        if (rec && rec.status === 'active') return rec;
        const ownerRecord: AuthorizedEmailRecord = {
          id: 'seed-owner',
          email: ownerEmail,
          buyer_name: 'Dono do App',
          cakto_order_id: 'OWNER-ADMIN',
          source: 'manual',
          status: 'active',
          released_at: new Date().toISOString(),
        };
        memoryAuthorizedEmails.set(ownerEmail, ownerRecord);
        return ownerRecord;
      }
      if (!rec || rec.status !== 'active') return null;
      return rec;
    }

    if (isOwner) {
      const rows = await sbRequest<AuthorizedEmailRecord[]>(
        `authorized_emails?email=eq.${encodeURIComponent(email)}&select=*`
      ).catch(() => []);
      if (rows[0] && rows[0].status === 'active') {
        return rows[0];
      }
      return {
        id: buildUserId(email),
        email,
        buyer_name: 'Dono do App',
        cakto_order_id: 'OWNER-ADMIN',
        source: 'manual',
        status: 'active',
        released_at: new Date().toISOString(),
      };
    }

    const rows = await sbRequest<AuthorizedEmailRecord[]>(
      `authorized_emails?email=eq.${encodeURIComponent(email)}&select=*`
    );
    const match = rows[0];
    if (!match || match.status !== 'active') return null;
    return match;
  },

  async getOrCreateAccountData(email: string, userId: string): Promise<AccountDataBundle> {
    const { connected } = getSupabaseEnv();
    if (!connected) {
      return getOrCreateMemoryAccount(email, userId);
    }

    const profiles = await sbRequest<
      Array<{
        id: string;
        email: string;
        display_name: string;
        home_voltage: HomeVoltage;
        water_shutoff_note: string;
        breaker_note: string;
        ac_model: string;
        shower_type: string;
        washer_brand: string;
        extra_notes: string;
        created_at: string;
        updated_at: string;
      }>
    >(`user_profiles?id=eq.${encodeURIComponent(userId)}&select=*`);

    let profileRow = profiles[0];
    if (!profileRow) {
      const byEmail = await sbRequest<typeof profiles>(
        `user_profiles?email=eq.${encodeURIComponent(email)}&select=*`
      ).catch(() => []);
      profileRow = byEmail[0];
    }
    if (!profileRow) {
      const createdRows = await sbRequest<typeof profiles>('user_profiles', {
        method: 'POST',
        prefer: 'return=representation,resolution=merge-duplicates',
        body: {
          id: userId,
          email,
          display_name: deriveDisplayName(email),
          home_voltage: '127V',
        },
      });
      profileRow = createdRows[0];
    }

    const effectiveUserId = profileRow.id;

    const [repairsRows, lessonsRows, maintRows, toolboxRows, diagRows] = await Promise.all([
      sbRequest<AccountDataBundle['repairs'][string][]>(
        `account_repairs?user_id=eq.${encodeURIComponent(effectiveUserId)}&select=*`
      ),
      sbRequest<AccountDataBundle['lessons'][string][]>(
        `account_lessons?user_id=eq.${encodeURIComponent(effectiveUserId)}&select=*`
      ),
      sbRequest<AccountDataBundle['maintenance'][string][]>(
        `account_maintenance?user_id=eq.${encodeURIComponent(effectiveUserId)}&select=*`
      ),
      sbRequest<AccountDataBundle['toolbox'][string][]>(
        `account_toolbox?user_id=eq.${encodeURIComponent(effectiveUserId)}&select=*`
      ),
      sbRequest<AccountDiagnosticRecord[]>(
        `account_diagnostics?user_id=eq.${encodeURIComponent(effectiveUserId)}&order=created_at.desc&limit=15&select=*`
      ),
    ]);

    const profile: UserProfile = {
      id: profileRow.id,
      email: profileRow.email,
      display_name: profileRow.display_name,
      home_voltage: profileRow.home_voltage,
      water_shutoff_note: profileRow.water_shutoff_note,
      breaker_note: profileRow.breaker_note,
      inventory: {
        ac_model: profileRow.ac_model,
        shower_type: profileRow.shower_type,
        washer_brand: profileRow.washer_brand,
        extra_notes: profileRow.extra_notes,
      },
      created_at: profileRow.created_at,
      updated_at: profileRow.updated_at,
    };

    const repairs: AccountDataBundle['repairs'] = {};
    for (const r of repairsRows) repairs[r.guide_id] = r;

    const lessons: AccountDataBundle['lessons'] = {};
    for (const l of lessonsRows) lessons[l.lesson_id] = l;

    const maintenance: AccountDataBundle['maintenance'] = {};
    for (const m of maintRows) maintenance[m.task_id] = m;

    const toolbox: AccountDataBundle['toolbox'] = {};
    for (const t of toolboxRows) toolbox[t.tool_id] = t;

    return {
      profile,
      repairs,
      lessons,
      maintenance,
      toolbox,
      diagnostics: diagRows,
    };
  },

  async updateProfile(
    email: string,
    userId: string,
    patch: Partial<{
      display_name: string;
      home_voltage: HomeVoltage;
      water_shutoff_note: string;
      breaker_note: string;
      inventory: HomeInventory;
    }>
  ): Promise<AccountDataBundle> {
    const { connected } = getSupabaseEnv();
    if (!connected) {
      const bundle = getOrCreateMemoryAccount(email, userId);
      bundle.profile = {
        ...bundle.profile,
        ...patch,
        inventory: patch.inventory
          ? { ...bundle.profile.inventory, ...patch.inventory }
          : bundle.profile.inventory,
        updated_at: new Date().toISOString(),
      };
      return { ...bundle };
    }

    const dbPatch: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (patch.display_name !== undefined) dbPatch.display_name = patch.display_name;
    if (patch.home_voltage !== undefined) dbPatch.home_voltage = patch.home_voltage;
    if (patch.water_shutoff_note !== undefined)
      dbPatch.water_shutoff_note = patch.water_shutoff_note;
    if (patch.breaker_note !== undefined) dbPatch.breaker_note = patch.breaker_note;
    if (patch.inventory) {
      dbPatch.ac_model = patch.inventory.ac_model;
      dbPatch.shower_type = patch.inventory.shower_type;
      dbPatch.washer_brand = patch.inventory.washer_brand;
      dbPatch.extra_notes = patch.inventory.extra_notes;
    }

    await sbRequest(`user_profiles?id=eq.${encodeURIComponent(userId)}`, {
      method: 'PATCH',
      body: dbPatch,
    });

    return this.getOrCreateAccountData(email, userId);
  },

  async toggleRepairField(
    email: string,
    userId: string,
    guideId: string,
    field: 'completed' | 'favorite'
  ): Promise<AccountDataBundle> {
    const currentBundle = await this.getOrCreateAccountData(email, userId);
    const prev = currentBundle.repairs[guideId];
    const nextCompleted =
      field === 'completed' ? !(prev?.completed ?? false) : prev?.completed ?? false;
    const nextFavorite =
      field === 'favorite' ? !(prev?.favorite ?? false) : prev?.favorite ?? false;

    const { connected } = getSupabaseEnv();
    if (!connected) {
      currentBundle.repairs[guideId] = {
        user_id: userId,
        guide_id: guideId,
        completed: nextCompleted,
        favorite: nextFavorite,
        notes: prev?.notes ?? '',
        completed_at:
          field === 'completed'
            ? nextCompleted
              ? new Date().toISOString()
              : null
            : prev?.completed_at ?? null,
      };
      return { ...currentBundle };
    }

    await sbRequest('account_repairs?on_conflict=user_id,guide_id', {
      method: 'POST',
      prefer: 'resolution=merge-duplicates',
      body: {
        user_id: userId,
        guide_id: guideId,
        completed: nextCompleted,
        favorite: nextFavorite,
        completed_at:
          field === 'completed'
            ? nextCompleted
              ? new Date().toISOString()
              : null
            : prev?.completed_at ?? null,
        updated_at: new Date().toISOString(),
      },
    });

    return this.getOrCreateAccountData(email, userId);
  },

  async toggleLesson(
    email: string,
    userId: string,
    lessonId: string
  ): Promise<AccountDataBundle> {
    const currentBundle = await this.getOrCreateAccountData(email, userId);
    const nextCompleted = !(currentBundle.lessons[lessonId]?.completed ?? false);

    const { connected } = getSupabaseEnv();
    if (!connected) {
      currentBundle.lessons[lessonId] = {
        user_id: userId,
        lesson_id: lessonId,
        completed: nextCompleted,
        completed_at: nextCompleted ? new Date().toISOString() : null,
      };
      return { ...currentBundle };
    }

    await sbRequest('account_lessons?on_conflict=user_id,lesson_id', {
      method: 'POST',
      prefer: 'resolution=merge-duplicates',
      body: {
        user_id: userId,
        lesson_id: lessonId,
        completed: nextCompleted,
        completed_at: nextCompleted ? new Date().toISOString() : null,
      },
    });

    return this.getOrCreateAccountData(email, userId);
  },

  async completeMaintenance(
    email: string,
    userId: string,
    taskId: string
  ): Promise<AccountDataBundle> {
    const currentBundle = await this.getOrCreateAccountData(email, userId);
    const prev = currentBundle.maintenance[taskId];
    const nextCompletions = (prev?.completions ?? 0) + 1;
    const now = new Date().toISOString();

    const { connected } = getSupabaseEnv();
    if (!connected) {
      currentBundle.maintenance[taskId] = {
        user_id: userId,
        task_id: taskId,
        last_completed_at: now,
        completions: nextCompletions,
      };
      return { ...currentBundle };
    }

    await sbRequest('account_maintenance?on_conflict=user_id,task_id', {
      method: 'POST',
      prefer: 'resolution=merge-duplicates',
      body: {
        user_id: userId,
        task_id: taskId,
        last_completed_at: now,
        completions: nextCompletions,
      },
    });

    return this.getOrCreateAccountData(email, userId);
  },

  async toggleToolbox(
    email: string,
    userId: string,
    toolId: string
  ): Promise<AccountDataBundle> {
    const currentBundle = await this.getOrCreateAccountData(email, userId);
    const nextOwned = !(currentBundle.toolbox[toolId]?.owned ?? false);

    const { connected } = getSupabaseEnv();
    if (!connected) {
      currentBundle.toolbox[toolId] = {
        user_id: userId,
        tool_id: toolId,
        owned: nextOwned,
      };
      return { ...currentBundle };
    }

    await sbRequest('account_toolbox?on_conflict=user_id,tool_id', {
      method: 'POST',
      prefer: 'resolution=merge-duplicates',
      body: {
        user_id: userId,
        tool_id: toolId,
        owned: nextOwned,
      },
    });

    return this.getOrCreateAccountData(email, userId);
  },

  async saveDiagnostic(
    email: string,
    userId: string,
    diagnostic: {
      diagnosisTitle: string;
      diagnosisSummary: string;
      riskLevel: string;
      riskScore: number;
    }
  ): Promise<void> {
    const { connected } = getSupabaseEnv();
    if (!connected) {
      const bundle = getOrCreateMemoryAccount(email, userId);
      bundle.diagnostics.unshift({
        id: crypto.randomUUID(),
        user_id: userId,
        diagnosis_title: diagnostic.diagnosisTitle,
        diagnosis_summary: diagnostic.diagnosisSummary,
        risk_level: diagnostic.riskLevel,
        risk_score: diagnostic.riskScore,
        created_at: new Date().toISOString(),
      });
      bundle.diagnostics = bundle.diagnostics.slice(0, 15);
      return;
    }

    await sbRequest('account_diagnostics', {
      method: 'POST',
      body: {
        user_id: userId,
        diagnosis_title: diagnostic.diagnosisTitle,
        diagnosis_summary: diagnostic.diagnosisSummary,
        risk_level: diagnostic.riskLevel,
        risk_score: diagnostic.riskScore,
      },
    });
  },

  /* --------------------- OWNER PIN & SELLER AREA --------------------- */

  async getOwnerPinStatus(): Promise<{ configured: boolean; viaEnv: boolean }> {
    if (process.env.OWNER_PIN?.trim()) {
      return { configured: true, viaEnv: true };
    }
    const { connected } = getSupabaseEnv();
    if (!connected) {
      return { configured: Boolean(memorySeller.ownerPinHash), viaEnv: false };
    }

    const rows = await sbRequest<Array<{ owner_pin_hash: string | null }>>(
      'seller_settings?id=eq.default&select=owner_pin_hash'
    ).catch(() => []);
    return { configured: Boolean(rows[0]?.owner_pin_hash), viaEnv: false };
  },

  async setupOwnerPin(pin: string): Promise<void> {
    const hash = hashPin(pin);
    const { connected } = getSupabaseEnv();
    if (!connected) {
      memorySeller.ownerPinHash = hash;
      return;
    }

    await sbRequest('seller_settings?on_conflict=id', {
      method: 'POST',
      prefer: 'resolution=merge-duplicates',
      body: {
        id: 'default',
        owner_email: getOwnerEmail(),
        owner_pin_hash: hash,
        support_email: getOwnerEmail(),
        updated_at: new Date().toISOString(),
      },
    });
  },

  async verifyOwnerPin(pin: string): Promise<boolean> {
    const envPin = process.env.OWNER_PIN?.trim();
    if (envPin) {
      return timingSafeEqualStrings(pin, envPin);
    }

    const { connected } = getSupabaseEnv();
    if (!connected) {
      if (!memorySeller.ownerPinHash) return false;
      return verifyPinHash(pin, memorySeller.ownerPinHash);
    }

    const rows = await sbRequest<Array<{ owner_pin_hash: string | null }>>(
      'seller_settings?id=eq.default&select=owner_pin_hash'
    );
    const stored = rows[0]?.owner_pin_hash;
    if (!stored) return false;
    return verifyPinHash(pin, stored);
  },

  async getSellerDashboard(): Promise<SellerDashboardData> {
    const { connected } = getSupabaseEnv();
    const webhookSecretConfigured = Boolean(process.env.CAKTO_WEBHOOK_SECRET?.trim());

    if (!connected) {
      return {
        settings: {
          supportWhatsapp: memorySeller.supportWhatsapp,
          supportEmail: memorySeller.supportEmail,
          welcomeTemplate: memorySeller.welcomeTemplate,
          ownerEmail: getOwnerEmail(),
          supabaseConnected: false,
          webhookSecretConfigured,
        },
        buyers: Array.from(memoryAuthorizedEmails.values()).sort((a, b) =>
          b.released_at.localeCompare(a.released_at)
        ),
        supportMessages: [...memorySupportMessages],
        webhookLogs: [...memoryWebhookLogs],
      };
    }

    const [settingsRows, buyers, supportMessages, webhookLogs] = await Promise.all([
      sbRequest<
        Array<{
          support_whatsapp: string;
          support_email: string;
          welcome_template: string;
          owner_email: string;
        }>
      >('seller_settings?id=eq.default&select=support_whatsapp,support_email,welcome_template,owner_email'),
      sbRequest<AuthorizedEmailRecord[]>(
        'authorized_emails?order=released_at.desc&select=*'
      ),
      sbRequest<SupportMessageRecord[]>(
        'support_messages?order=created_at.desc&limit=50&select=*'
      ),
      sbRequest<CaktoWebhookLogRecord[]>(
        'cakto_webhook_logs?order=received_at.desc&limit=50&select=*'
      ),
    ]);

    const s = settingsRows[0];
    return {
      settings: {
        supportWhatsapp: s?.support_whatsapp ?? '',
        supportEmail: s?.support_email ?? getOwnerEmail(),
        welcomeTemplate: s?.welcome_template ?? DEFAULT_WELCOME_TEMPLATE,
        ownerEmail: s?.owner_email ?? getOwnerEmail(),
        supabaseConnected: true,
        webhookSecretConfigured,
      },
      buyers,
      supportMessages,
      webhookLogs,
    };
  },

  async updateSellerSettings(patch: {
    supportWhatsapp: string;
    supportEmail: string;
    welcomeTemplate: string;
  }): Promise<void> {
    const { connected } = getSupabaseEnv();
    if (!connected) {
      memorySeller.supportWhatsapp = patch.supportWhatsapp;
      memorySeller.supportEmail = patch.supportEmail;
      memorySeller.welcomeTemplate = patch.welcomeTemplate || DEFAULT_WELCOME_TEMPLATE;
      return;
    }

    await sbRequest('seller_settings?on_conflict=id', {
      method: 'POST',
      prefer: 'resolution=merge-duplicates',
      body: {
        id: 'default',
        owner_email: getOwnerEmail(),
        support_whatsapp: patch.supportWhatsapp,
        support_email: patch.supportEmail,
        welcome_template: patch.welcomeTemplate || DEFAULT_WELCOME_TEMPLATE,
        updated_at: new Date().toISOString(),
      },
    });
  },

  async upsertAuthorizedBuyer(input: {
    email: string;
    buyerName: string;
    orderId: string | null;
    source: 'cakto' | 'manual';
    status: 'active' | 'revoked';
  }): Promise<AuthorizedEmailRecord> {
    const email = normalizeEmail(input.email);
    const { connected } = getSupabaseEnv();

    if (!connected) {
      const existing = memoryAuthorizedEmails.get(email);
      const record: AuthorizedEmailRecord = {
        id: existing?.id ?? crypto.randomUUID(),
        email,
        buyer_name: input.buyerName || existing?.buyer_name || deriveDisplayName(email),
        cakto_order_id: input.orderId ?? existing?.cakto_order_id ?? null,
        source: input.source,
        status: input.status,
        released_at: existing?.released_at ?? new Date().toISOString(),
      };
      memoryAuthorizedEmails.set(email, record);
      return record;
    }

    const rows = await sbRequest<AuthorizedEmailRecord[]>(
      'authorized_emails?on_conflict=email',
      {
        method: 'POST',
        prefer: 'return=representation,resolution=merge-duplicates',
        body: {
          email,
          buyer_name: input.buyerName || deriveDisplayName(email),
          cakto_order_id: input.orderId,
          source: input.source,
          status: input.status,
          updated_at: new Date().toISOString(),
        },
      }
    );
    return rows[0];
  },

  async toggleBuyerStatus(
    email: string,
    nextStatus: 'active' | 'revoked'
  ): Promise<void> {
    const normalized = normalizeEmail(email);
    if (normalized === getOwnerEmail() && nextStatus === 'revoked') {
      return;
    }
    const { connected } = getSupabaseEnv();
    if (!connected) {
      const rec = memoryAuthorizedEmails.get(normalized);
      if (rec) {
        rec.status = nextStatus;
        memoryAuthorizedEmails.set(normalized, rec);
      }
      return;
    }

    await sbRequest(`authorized_emails?email=eq.${encodeURIComponent(normalized)}`, {
      method: 'PATCH',
      body: {
        status: nextStatus,
        updated_at: new Date().toISOString(),
      },
    });
  },

  async resolveSupportMessage(id: string, nextStatus: 'open' | 'resolved'): Promise<void> {
    const { connected } = getSupabaseEnv();
    if (!connected) {
      const msg = memorySupportMessages.find((m) => m.id === id);
      if (msg) msg.status = nextStatus;
      return;
    }

    await sbRequest(`support_messages?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: { status: nextStatus },
    });
  },

  async logCaktoWebhook(entry: {
    eventType: string;
    buyerEmail: string;
    buyerName: string;
    orderId: string | null;
    actionTaken: string;
    statusCode: number;
  }): Promise<void> {
    const { connected } = getSupabaseEnv();
    if (!connected) {
      memoryWebhookLogs.unshift({
        id: crypto.randomUUID(),
        event_type: entry.eventType,
        buyer_email: entry.buyerEmail,
        buyer_name: entry.buyerName,
        cakto_order_id: entry.orderId,
        action_taken: entry.actionTaken,
        status_code: entry.statusCode,
        received_at: new Date().toISOString(),
      });
      if (memoryWebhookLogs.length > 50) memoryWebhookLogs.length = 50;
      return;
    }

    await sbRequest('cakto_webhook_logs', {
      method: 'POST',
      body: {
        event_type: entry.eventType,
        buyer_email: entry.buyerEmail,
        buyer_name: entry.buyerName,
        cakto_order_id: entry.orderId,
        action_taken: entry.actionTaken,
        status_code: entry.statusCode,
      },
    });
  },
};
