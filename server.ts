import 'dotenv/config';
import crypto from 'node:crypto';
import express, { type NextFunction, type Request, type Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type } from '@google/genai';
import {
  buildUserId,
  getOwnerEmail,
  normalizeEmail,
  serverStore,
  timingSafeEqualStrings,
} from './server/store.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Chave de assinatura de sessão em memória se SESSION_SECRET não estiver no ambiente
const SESSION_SIGNING_SECRET =
  process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

interface SessionPayload {
  sub: string;
  email: string;
  isOwner: boolean;
  pinVerified: boolean;
  exp: number;
}

interface AuthenticatedRequest extends Request {
  session?: SessionPayload;
}

function signSessionToken(payload: Omit<SessionPayload, 'exp'>, ttlHours = 12): string {
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Date.now() + ttlHours * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SIGNING_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySessionToken(token: string): SessionPayload | null {
  const [encoded, sig] = token.split('.');
  if (!encoded || !sig) return null;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SIGNING_SECRET)
    .update(encoded)
    .digest('base64url');
  if (!timingSafeEqualStrings(sig, expectedSig)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed.sub || !parsed.email || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim() || null;
}

async function requireBuyerAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Sessão não autenticada. Faça login com o e-mail da compra.' });
    return;
  }
  const session = verifySessionToken(token);
  if (!session) {
    res.status(401).json({ error: 'Sessão expirada ou inválida. Entre novamente.' });
    return;
  }

  // Revalida no banco se o e-mail continua ativo (bloqueio imediato em reembolso/chargeback)
  const activeBuyer = await serverStore.checkEmailAuthorized(session.email).catch(() => null);
  if (!activeBuyer) {
    res.status(403).json({
      error: 'Acesso bloqueado ou não liberado. Use o mesmo e-mail ativo da compra na Cakto.',
    });
    return;
  }

  req.session = session;
  next();
}

async function requireOwnerAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  if (!req.session || !req.session.isOwner) {
    res.status(403).json({ error: 'Área exclusiva da conta do dono.' });
    return;
  }
  next();
}

async function requireOwnerPinVerified(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  if (!req.session || !req.session.isOwner || !req.session.pinVerified) {
    res.status(403).json({ error: 'Confirme o PIN do dono para acessar a Área do vendedor.' });
    return;
  }
  next();
}

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function processCaktoEvent(input: {
  eventRaw: string;
  buyerEmailRaw: string;
  buyerNameRaw: string;
  orderIdRaw: string | null;
}): Promise<{ ok: boolean; actionTaken: string }> {
  const event = input.eventRaw.toLowerCase().trim();
  const buyerEmail = normalizeEmail(input.buyerEmailRaw);
  const buyerName = input.buyerNameRaw.trim();

  if (!buyerEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyerEmail)) {
    await serverStore.logCaktoWebhook({
      eventType: event || 'desconhecido',
      buyerEmail: input.buyerEmailRaw || '(vazio)',
      buyerName,
      orderId: input.orderIdRaw,
      actionTaken: 'Ignorado: e-mail do comprador ausente ou inválido',
      statusCode: 400,
    });
    return { ok: false, actionTaken: 'E-mail ausente ou inválido.' };
  }

  const isApproved =
    event.includes('approved') ||
    event.includes('aprovad') ||
    event === 'paid' ||
    event.includes('payment_confirmed') ||
    event.includes('completed');

  const isRevoked =
    event.includes('refund') ||
    event.includes('reembols') ||
    event.includes('chargeback') ||
    event.includes('cancel') ||
    event.includes('disput');

  if (isApproved) {
    await serverStore.upsertAuthorizedBuyer({
      email: buyerEmail,
      buyerName,
      orderId: input.orderIdRaw,
      source: 'cakto',
      status: 'active',
    });
    const actionTaken = 'Compra aprovada: e-mail liberado automaticamente';
    await serverStore.logCaktoWebhook({
      eventType: event,
      buyerEmail,
      buyerName,
      orderId: input.orderIdRaw,
      actionTaken,
      statusCode: 200,
    });
    return { ok: true, actionTaken };
  }

  if (isRevoked) {
    await serverStore.upsertAuthorizedBuyer({
      email: buyerEmail,
      buyerName,
      orderId: input.orderIdRaw,
      source: 'cakto',
      status: 'revoked',
    });
    const actionTaken = 'Reembolso/Chargeback/Cancelamento: acesso bloqueado';
    await serverStore.logCaktoWebhook({
      eventType: event,
      buyerEmail,
      buyerName,
      orderId: input.orderIdRaw,
      actionTaken,
      statusCode: 200,
    });
    return { ok: true, actionTaken };
  }

  const actionTaken = 'Evento informativo recebido sem alteração de acesso';
  await serverStore.logCaktoWebhook({
    eventType: event || 'evento',
    buyerEmail,
    buyerName,
    orderId: input.orderIdRaw,
    actionTaken,
    statusCode: 200,
  });
  return { ok: true, actionTaken };
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '25mb' }));

  /* --------------------- ROTAS PÚBLICAS (VISITANTE) --------------------- */

  app.get('/api/public/config', async (_req: Request, res: Response) => {
    try {
      const cfg = await serverStore.getPublicSupportConfig();
      res.json(cfg);
    } catch {
      res.status(500).json({ error: 'Erro ao carregar informações de suporte.' });
    }
  });

  app.post('/api/public/support', async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        senderName?: string;
        senderEmail?: string;
        message?: string;
      };
      const senderName = (body.senderName ?? '').trim().slice(0, 120);
      const senderEmail = normalizeEmail(body.senderEmail ?? '');
      const message = (body.message ?? '').trim().slice(0, 1500);

      if (!senderName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail) || message.length < 5) {
        res.status(400).json({
          error: 'Preencha nome, um e-mail válido e sua mensagem de suporte.',
        });
        return;
      }

      await serverStore.createSupportMessage({ senderName, senderEmail, message });
      res.status(201).json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Não foi possível enviar sua mensagem agora.' });
    }
  });

  /* --------------------- LOGIN DO COMPRADOR (CAKTO) --------------------- */

  app.post('/api/auth/verify-email', async (req: Request, res: Response) => {
    try {
      const body = req.body as { email?: string };
      const email = normalizeEmail(body.email ?? '');

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        res.status(400).json({
          authorized: false,
          message: 'Digite um e-mail válido para continuar.',
        });
        return;
      }

      const activeRecord = await serverStore.checkEmailAuthorized(email);
      if (!activeRecord) {
        res.status(403).json({
          authorized: false,
          message:
            'Este e-mail não está liberado no momento. Use o mesmo e-mail do pagamento na Cakto.',
        });
        return;
      }

      const userId = buildUserId(email);
      const bundle = await serverStore.getOrCreateAccountData(email, userId);
      const isOwner = email === getOwnerEmail();
      const token = signSessionToken({
        sub: bundle.profile.id,
        email,
        isOwner,
        pinVerified: false,
      });

      res.json({
        authorized: true,
        message: 'Acesso liberado.',
        token,
        isOwner,
        profile: bundle.profile,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('[verify-email error]', msg);
      let userMsg = 'Erro ao validar acesso no servidor.';
      if (msg.includes('42P01') || msg.includes('PGRST205') || msg.includes('Could not find the table')) {
        userMsg = 'Faltam tabelas no Supabase. Cole e execute o SQL completo no SQL Editor.';
      } else if (msg.includes('42501') || msg.includes('permission denied') || msg.includes('row-level security')) {
        userMsg = 'Permissão negada no Supabase (RLS/role). Verifique as permissões SQL e use a chave service_role.';
      } else if (msg.includes('401') || msg.includes('Invalid API key') || msg.includes('JWT')) {
        userMsg = 'Chave SUPABASE_SERVICE_ROLE_KEY inválida ou incompatível em Settings > Secrets.';
      } else if (msg.includes('42703') || msg.includes('PGRST204') || msg.includes('column')) {
        userMsg = 'Coluna ausente na tabela do Supabase. Execute o SQL de atualização no SQL Editor.';
      }
      res.status(500).json({
        authorized: false,
        message: userMsg,
      });
    }
  });

  /* --------------------- WEBHOOK PÚBLICO DA CAKTO --------------------- */

  app.post('/api/webhooks/cakto', async (req: Request, res: Response) => {
    try {
      const configuredSecret = process.env.CAKTO_WEBHOOK_SECRET?.trim();
      if (!configuredSecret) {
        await serverStore.logCaktoWebhook({
          eventType: 'webhook_nao_configurado',
          buyerEmail: '-',
          buyerName: '',
          orderId: null,
          actionTaken: 'Recusado: defina CAKTO_WEBHOOK_SECRET no servidor',
          statusCode: 503,
        });
        res.status(503).json({
          error: 'CAKTO_WEBHOOK_SECRET não configurado no servidor.',
        });
        return;
      }

      const body = (req.body ?? {}) as Record<string, unknown>;
      const authHeader = req.headers.authorization;
      const bearerSecret =
        typeof authHeader === 'string' && authHeader.startsWith('Bearer ')
          ? authHeader.slice(7).trim()
          : '';

      const providedSecret = String(
        req.headers['x-cakto-secret'] ??
          req.headers['x-webhook-secret'] ??
          req.headers['x-cakto-signature'] ??
          bearerSecret ??
          body.secret ??
          req.query.secret ??
          ''
      ).trim();

      if (!providedSecret || !timingSafeEqualStrings(providedSecret, configuredSecret)) {
        await serverStore.logCaktoWebhook({
          eventType: String(body.event ?? body.evento ?? 'chave_invalida'),
          buyerEmail: '-',
          buyerName: '',
          orderId: null,
          actionTaken: 'Recusado: chave secreta da Cakto inválida',
          statusCode: 401,
        });
        res.status(401).json({ error: 'Chave secreta do webhook inválida.' });
        return;
      }

      const dataObj = (body.data && typeof body.data === 'object' ? body.data : body) as Record<
        string,
        unknown
      >;
      const customerObj = (
        dataObj.customer && typeof dataObj.customer === 'object'
          ? dataObj.customer
          : dataObj.buyer && typeof dataObj.buyer === 'object'
          ? dataObj.buyer
          : {}
      ) as Record<string, unknown>;

      const eventRaw = String(body.event ?? body.evento ?? dataObj.status ?? '');
      const buyerEmailRaw = String(
        customerObj.email ?? dataObj.customer_email ?? dataObj.email ?? body.email ?? ''
      );
      const buyerNameRaw = String(
        customerObj.name ?? dataObj.customer_name ?? dataObj.name ?? body.name ?? ''
      );
      const orderIdRaw =
        dataObj.id || dataObj.order_id || body.id
          ? String(dataObj.id ?? dataObj.order_id ?? body.id)
          : null;

      const outcome = await processCaktoEvent({
        eventRaw,
        buyerEmailRaw,
        buyerNameRaw,
        orderIdRaw,
      });

      res.status(outcome.ok ? 200 : 400).json(outcome);
    } catch {
      res.status(500).json({ error: 'Erro interno ao processar webhook da Cakto.' });
    }
  });

  /* --------------------- ROTAS DA CONTA DO COMPRADOR --------------------- */

  app.get('/api/account/data', requireBuyerAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const session = req.session!;
      const bundle = await serverStore.getOrCreateAccountData(session.email, session.sub);
      res.json(bundle);
    } catch {
      res.status(500).json({ error: 'Erro ao carregar dados da conta.' });
    }
  });

  app.put('/api/account/profile', requireBuyerAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const session = req.session!;
      const body = req.body as Record<string, unknown>;
      const updated = await serverStore.updateProfile(session.email, session.sub, {
        display_name: typeof body.display_name === 'string' ? body.display_name.slice(0, 80) : undefined,
        home_voltage:
          body.home_voltage === '127V' || body.home_voltage === '220V' || body.home_voltage === 'Bivolt'
            ? body.home_voltage
            : undefined,
        water_shutoff_note:
          typeof body.water_shutoff_note === 'string'
            ? body.water_shutoff_note.slice(0, 200)
            : undefined,
        breaker_note:
          typeof body.breaker_note === 'string' ? body.breaker_note.slice(0, 200) : undefined,
        inventory:
          body.inventory && typeof body.inventory === 'object'
            ? {
                ac_model: String((body.inventory as Record<string, unknown>).ac_model ?? '').slice(0, 140),
                shower_type: String((body.inventory as Record<string, unknown>).shower_type ?? '').slice(0, 140),
                washer_brand: String((body.inventory as Record<string, unknown>).washer_brand ?? '').slice(0, 140),
                extra_notes: String((body.inventory as Record<string, unknown>).extra_notes ?? '').slice(0, 250),
              }
            : undefined,
      });
      res.json(updated);
    } catch {
      res.status(500).json({ error: 'Erro ao atualizar inventário da conta.' });
    }
  });

  app.post('/api/account/repairs/toggle', requireBuyerAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const session = req.session!;
      const { guideId, field } = req.body as { guideId?: string; field?: 'completed' | 'favorite' };
      if (!guideId || (field !== 'completed' && field !== 'favorite')) {
        res.status(400).json({ error: 'Parâmetros inválidos.' });
        return;
      }
      const updated = await serverStore.toggleRepairField(session.email, session.sub, guideId, field);
      res.json(updated);
    } catch {
      res.status(500).json({ error: 'Erro ao atualizar reparo.' });
    }
  });

  app.post('/api/account/lessons/toggle', requireBuyerAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const session = req.session!;
      const { lessonId } = req.body as { lessonId?: string };
      if (!lessonId) {
        res.status(400).json({ error: 'Aula não informada.' });
        return;
      }
      const updated = await serverStore.toggleLesson(session.email, session.sub, lessonId);
      res.json(updated);
    } catch {
      res.status(500).json({ error: 'Erro ao atualizar aula.' });
    }
  });

  app.post('/api/account/maintenance/complete', requireBuyerAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const session = req.session!;
      const { taskId } = req.body as { taskId?: string };
      if (!taskId) {
        res.status(400).json({ error: 'Tarefa não informada.' });
        return;
      }
      const updated = await serverStore.completeMaintenance(session.email, session.sub, taskId);
      res.json(updated);
    } catch {
      res.status(500).json({ error: 'Erro ao registrar manutenção.' });
    }
  });

  app.post('/api/account/toolbox/toggle', requireBuyerAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const session = req.session!;
      const { toolId } = req.body as { toolId?: string };
      if (!toolId) {
        res.status(400).json({ error: 'Ferramenta não informada.' });
        return;
      }
      const updated = await serverStore.toggleToolbox(session.email, session.sub, toolId);
      res.json(updated);
    } catch {
      res.status(500).json({ error: 'Erro ao atualizar caixa de ferramentas.' });
    }
  });

  /* --------------------- SCANNER COM IA (CONTA AUTENTICADA) --------------------- */

  app.post('/api/scan-problem', requireBuyerAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const ai = createGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: 'Chave GEMINI_API_KEY não configurada no servidor. Verifique Settings > Secrets.',
        });
        return;
      }

      const body = req.body as {
        mediaBase64?: string;
        mimeType?: string;
        description?: string;
      };

      const mediaBase64 = typeof body.mediaBase64 === 'string' ? body.mediaBase64.trim() : '';
      const mimeType = typeof body.mimeType === 'string' ? body.mimeType.trim() : '';
      const description = typeof body.description === 'string' ? body.description.trim() : '';

      if (!mediaBase64 && !description) {
        res.status(400).json({
          error: 'Envie uma foto, vídeo curto ou descreva o problema para analisar.',
        });
        return;
      }

      const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
      if (mediaBase64 && mimeType) {
        parts.push({ inlineData: { mimeType, data: mediaBase64 } });
      }

      const userPrompt = [
        'Analise este problema residencial enviado pelo usuário.',
        description ? `Relato adicional do morador: "${description}".` : '',
        'Retorne um diagnóstico prático para marido de aluguel doméstico no Brasil:',
        '- Se for elétrica ou hidráulica, o PRIMEIRO passo obrigatório deve ser desligar o disjuntor ou fechar o registro.',
        '- Avalie honestamente o termômetro de risco de 1 (bem simples faça você mesmo) a 10 (perigoso/estrutural, chame um profissional).',
        '- Na lista de compras, informe o nome técnico e a medida exata padrão brasileiro (ex: "Reparo de registro de pressão 3/4", "Bucha nylon S8").',
        '- Se corresponder a um dos guias internos (chuveiro-frio, pia-entupida, pendurar-quadro, tv-na-parede, torneira-pingando, descarga, furar-parede, trocar-tomada, pintar-parede), preencha matchedGuideId; caso contrário retorne string vazia.',
      ]
        .filter(Boolean)
        .join('\n');

      parts.push({ text: userPrompt });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts },
        config: {
          systemInstruction:
            'Você é um especialista brasileiro em reparos domésticos (marido de aluguel) do app Resolve em Casa. Fale em português do Brasil claro, direto, seguro e sem termos complicados.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              diagnosisTitle: { type: Type.STRING },
              diagnosisSummary: { type: Type.STRING },
              mascotAdvice: { type: Type.STRING },
              riskLevel: { type: Type.STRING },
              riskScore: { type: Type.INTEGER },
              riskReason: { type: Type.STRING },
              estimatedPartsCost: { type: Type.STRING },
              matchedGuideId: { type: Type.STRING },
              steps: { type: Type.ARRAY, items: { type: Type.STRING } },
              shoppingList: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    technicalName: { type: Type.STRING },
                    exactSpec: { type: Type.STRING },
                    storeClerkNote: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      });

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText) as {
        diagnosisTitle?: string;
        diagnosisSummary?: string;
        riskLevel?: string;
        riskScore?: number;
      };

      // Salva diagnóstico na conta do comprador
      if (req.session && parsed.diagnosisTitle) {
        await serverStore
          .saveDiagnostic(req.session.email, req.session.sub, {
            diagnosisTitle: String(parsed.diagnosisTitle),
            diagnosisSummary: String(parsed.diagnosisSummary ?? ''),
            riskLevel: String(parsed.riskLevel ?? 'caution'),
            riskScore: Number(parsed.riskScore ?? 5),
          })
          .catch(() => {});
      }

      res.json(parsed);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Erro interno ao analisar o problema.';
      res.status(500).json({ error: message });
    }
  });

  /* --------------------- ÁREA DO VENDEDOR (APENAS DONO + PIN) --------------------- */

  app.get(
    '/api/seller/pin-status',
    requireBuyerAuth,
    requireOwnerAuth,
    async (_req: AuthenticatedRequest, res: Response) => {
      try {
        const status = await serverStore.getOwnerPinStatus();
        res.json(status);
      } catch {
        res.status(500).json({ error: 'Erro ao verificar PIN do dono.' });
      }
    }
  );

  app.post(
    '/api/seller/pin/setup',
    requireBuyerAuth,
    requireOwnerAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const status = await serverStore.getOwnerPinStatus();
        if (status.configured) {
          res.status(409).json({ error: 'O PIN do dono já foi configurado anteriormente.' });
          return;
        }
        const pin = String((req.body as { pin?: string }).pin ?? '').trim();
        if (!/^\d{4,8}$/.test(pin)) {
          res.status(400).json({ error: 'Crie um PIN numérico de 4 a 8 dígitos.' });
          return;
        }
        await serverStore.setupOwnerPin(pin);
        const session = req.session!;
        const sellerToken = signSessionToken({
          sub: session.sub,
          email: session.email,
          isOwner: true,
          pinVerified: true,
        });
        res.json({ ok: true, token: sellerToken });
      } catch {
        res.status(500).json({ error: 'Erro ao salvar PIN do dono.' });
      }
    }
  );

  app.post(
    '/api/seller/pin/verify',
    requireBuyerAuth,
    requireOwnerAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const pin = String((req.body as { pin?: string }).pin ?? '').trim();
        if (!pin) {
          res.status(400).json({ error: 'Digite o PIN do dono.' });
          return;
        }
        const ok = await serverStore.verifyOwnerPin(pin);
        if (!ok) {
          res.status(403).json({ error: 'PIN incorreto.' });
          return;
        }
        const session = req.session!;
        const sellerToken = signSessionToken({
          sub: session.sub,
          email: session.email,
          isOwner: true,
          pinVerified: true,
        });
        res.json({ ok: true, token: sellerToken });
      } catch {
        res.status(500).json({ error: 'Erro ao validar PIN.' });
      }
    }
  );

  app.get(
    '/api/seller/dashboard',
    requireBuyerAuth,
    requireOwnerPinVerified,
    async (_req: AuthenticatedRequest, res: Response) => {
      try {
        const data = await serverStore.getSellerDashboard();
        res.json(data);
      } catch {
        res.status(500).json({ error: 'Erro ao carregar Área do vendedor.' });
      }
    }
  );

  app.put(
    '/api/seller/settings',
    requireBuyerAuth,
    requireOwnerPinVerified,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const body = req.body as {
          supportWhatsapp?: string;
          supportEmail?: string;
          welcomeTemplate?: string;
        };
        await serverStore.updateSellerSettings({
          supportWhatsapp: String(body.supportWhatsapp ?? '').trim().slice(0, 40),
          supportEmail: String(body.supportEmail ?? '').trim().slice(0, 140),
          welcomeTemplate: String(body.welcomeTemplate ?? '').trim().slice(0, 1000),
        });
        const data = await serverStore.getSellerDashboard();
        res.json(data);
      } catch {
        res.status(500).json({ error: 'Erro ao atualizar configurações.' });
      }
    }
  );

  app.post(
    '/api/seller/buyers/manual',
    requireBuyerAuth,
    requireOwnerPinVerified,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const body = req.body as { email?: string; buyerName?: string };
        const email = normalizeEmail(body.email ?? '');
        const buyerName = String(body.buyerName ?? '').trim().slice(0, 120);

        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          res.status(400).json({ error: 'Informe um e-mail válido para liberar.' });
          return;
        }

        await serverStore.upsertAuthorizedBuyer({
          email,
          buyerName,
          orderId: 'MANUAL-RESERVA',
          source: 'manual',
          status: 'active',
        });
        const data = await serverStore.getSellerDashboard();
        res.json(data);
      } catch {
        res.status(500).json({ error: 'Erro ao liberar e-mail manualmente.' });
      }
    }
  );

  app.post(
    '/api/seller/buyers/status',
    requireBuyerAuth,
    requireOwnerPinVerified,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const body = req.body as { email?: string; status?: 'active' | 'revoked' };
        if (!body.email || (body.status !== 'active' && body.status !== 'revoked')) {
          res.status(400).json({ error: 'Parâmetros inválidos.' });
          return;
        }
        await serverStore.toggleBuyerStatus(body.email, body.status);
        const data = await serverStore.getSellerDashboard();
        res.json(data);
      } catch {
        res.status(500).json({ error: 'Erro ao atualizar status do comprador.' });
      }
    }
  );

  app.post(
    '/api/seller/support/resolve',
    requireBuyerAuth,
    requireOwnerPinVerified,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const body = req.body as { id?: string; status?: 'open' | 'resolved' };
        if (!body.id || (body.status !== 'open' && body.status !== 'resolved')) {
          res.status(400).json({ error: 'Parâmetros inválidos.' });
          return;
        }
        await serverStore.resolveSupportMessage(body.id, body.status);
        const data = await serverStore.getSellerDashboard();
        res.json(data);
      } catch {
        res.status(500).json({ error: 'Erro ao atualizar mensagem de suporte.' });
      }
    }
  );

  app.post(
    '/api/seller/webhook-test',
    requireBuyerAuth,
    requireOwnerPinVerified,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const body = req.body as {
          eventType?: string;
          buyerEmail?: string;
          buyerName?: string;
        };
        await processCaktoEvent({
          eventRaw: body.eventType ?? 'purchase_approved',
          buyerEmailRaw: body.buyerEmail ?? '',
          buyerNameRaw: body.buyerName ?? '',
          orderIdRaw: `TESTE-${Date.now().toString().slice(-5)}`,
        });
        const data = await serverStore.getSellerDashboard();
        res.json(data);
      } catch {
        res.status(500).json({ error: 'Erro ao simular evento Cakto.' });
      }
    }
  );

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Resolve em Casa server running on port ${PORT}`);
  });
}

startServer();
