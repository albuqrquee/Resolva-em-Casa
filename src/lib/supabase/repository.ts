import type {
  AccountDataBundle,
  AuthVerificationResult,
  HomeInventory,
  HomeVoltage,
  PublicSupportConfig,
  SellerDashboardData,
} from './types';

async function apiJson<T>(
  url: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT';
    token?: string | null;
    body?: unknown;
  } = {}
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  const res = await fetch(url, {
    method: options.method ?? 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const data = (await res.json().catch(() => ({}))) as T & { error?: string; message?: string };
  if (!res.ok) {
    throw new Error(data.error || data.message || `Erro na requisição (${res.status})`);
  }
  return data;
}

export const publicRepository = {
  async getSupportConfig(): Promise<PublicSupportConfig> {
    return apiJson<PublicSupportConfig>('/api/public/config');
  },

  async sendSupportMessage(input: {
    senderName: string;
    senderEmail: string;
    message: string;
  }): Promise<void> {
    await apiJson('/api/public/support', {
      method: 'POST',
      body: input,
    });
  },
};

export const authRepository = {
  async verifyCaktoPurchaseEmail(rawEmail: string): Promise<AuthVerificationResult> {
    const res = await fetch('/api/auth/verify-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: rawEmail.trim().toLowerCase() }),
    });
    const data = (await res.json().catch(() => ({}))) as AuthVerificationResult;
    return {
      authorized: Boolean(data.authorized),
      message: data.message ?? 'Não foi possível validar seu acesso.',
      token: data.token,
      isOwner: Boolean(data.isOwner),
      profile: data.profile,
    };
  },
};

export const accountRepository = {
  async getAccountData(token: string): Promise<AccountDataBundle> {
    return apiJson<AccountDataBundle>('/api/account/data', { token });
  },

  async toggleGuideCompleted(token: string, guideId: string): Promise<AccountDataBundle> {
    return apiJson<AccountDataBundle>('/api/account/repairs/toggle', {
      method: 'POST',
      token,
      body: { guideId, field: 'completed' },
    });
  },

  async toggleGuideFavorite(token: string, guideId: string): Promise<AccountDataBundle> {
    return apiJson<AccountDataBundle>('/api/account/repairs/toggle', {
      method: 'POST',
      token,
      body: { guideId, field: 'favorite' },
    });
  },

  async toggleLessonCompleted(token: string, lessonId: string): Promise<AccountDataBundle> {
    return apiJson<AccountDataBundle>('/api/account/lessons/toggle', {
      method: 'POST',
      token,
      body: { lessonId },
    });
  },

  async completeMaintenanceTask(token: string, taskId: string): Promise<AccountDataBundle> {
    return apiJson<AccountDataBundle>('/api/account/maintenance/complete', {
      method: 'POST',
      token,
      body: { taskId },
    });
  },

  async toggleToolboxItem(token: string, toolId: string): Promise<AccountDataBundle> {
    return apiJson<AccountDataBundle>('/api/account/toolbox/toggle', {
      method: 'POST',
      token,
      body: { toolId },
    });
  },

  async updateHomeProfile(
    token: string,
    patch: Partial<{
      display_name: string;
      home_voltage: HomeVoltage;
      water_shutoff_note: string;
      breaker_note: string;
      inventory: HomeInventory;
    }>
  ): Promise<AccountDataBundle> {
    return apiJson<AccountDataBundle>('/api/account/profile', {
      method: 'PUT',
      token,
      body: patch,
    });
  },
};

export const sellerRepository = {
  async getPinStatus(token: string): Promise<{ configured: boolean; viaEnv: boolean }> {
    return apiJson<{ configured: boolean; viaEnv: boolean }>('/api/seller/pin-status', {
      token,
    });
  },

  async setupOwnerPin(token: string, pin: string): Promise<{ ok: boolean; token: string }> {
    return apiJson<{ ok: boolean; token: string }>('/api/seller/pin/setup', {
      method: 'POST',
      token,
      body: { pin },
    });
  },

  async verifyOwnerPin(token: string, pin: string): Promise<{ ok: boolean; token: string }> {
    return apiJson<{ ok: boolean; token: string }>('/api/seller/pin/verify', {
      method: 'POST',
      token,
      body: { pin },
    });
  },

  async getDashboard(sellerToken: string): Promise<SellerDashboardData> {
    return apiJson<SellerDashboardData>('/api/seller/dashboard', {
      token: sellerToken,
    });
  },

  async updateSettings(
    sellerToken: string,
    patch: { supportWhatsapp: string; supportEmail: string; welcomeTemplate: string }
  ): Promise<SellerDashboardData> {
    return apiJson<SellerDashboardData>('/api/seller/settings', {
      method: 'PUT',
      token: sellerToken,
      body: patch,
    });
  },

  async releaseBuyerManual(
    sellerToken: string,
    input: { email: string; buyerName: string }
  ): Promise<SellerDashboardData> {
    return apiJson<SellerDashboardData>('/api/seller/buyers/manual', {
      method: 'POST',
      token: sellerToken,
      body: input,
    });
  },

  async toggleBuyerStatus(
    sellerToken: string,
    email: string,
    status: 'active' | 'revoked'
  ): Promise<SellerDashboardData> {
    return apiJson<SellerDashboardData>('/api/seller/buyers/status', {
      method: 'POST',
      token: sellerToken,
      body: { email, status },
    });
  },

  async resolveSupportMessage(
    sellerToken: string,
    id: string,
    status: 'open' | 'resolved'
  ): Promise<SellerDashboardData> {
    return apiJson<SellerDashboardData>('/api/seller/support/resolve', {
      method: 'POST',
      token: sellerToken,
      body: { id, status },
    });
  },

  async simulateCaktoEvent(
    sellerToken: string,
    input: { eventType: string; buyerEmail: string; buyerName: string }
  ): Promise<SellerDashboardData> {
    return apiJson<SellerDashboardData>('/api/seller/webhook-test', {
      method: 'POST',
      token: sellerToken,
      body: input,
    });
  },
};
