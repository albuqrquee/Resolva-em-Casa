import type { AccountDataBundle } from '../lib/supabase/types';
import { REPAIR_GUIDES } from './guides';
import { COURSE_MODULES } from './courses';

export interface MaintenanceTaskDef {
  id: string;
  title: string;
  frequencyLabel: string;
  intervalDays: number;
  xpReward: number;
  tip: string;
}

export const MAINTENANCE_TASKS: MaintenanceTaskDef[] = [
  {
    id: 'maint-ac-filter',
    title: 'Limpar filtro do ar-condicionado',
    frequencyLabel: 'A cada 30 dias',
    intervalDays: 30,
    xpReward: 40,
    tip: 'Lave as telas em água corrente, seque à sombra e economize na conta de luz.',
  },
  {
    id: 'maint-dr-test',
    title: 'Testar botão do disjuntor DR',
    frequencyLabel: 'A cada 90 dias',
    intervalDays: 90,
    xpReward: 50,
    tip: 'Aperte o botão "T" no quadro de luz: ele precisa desarmar na hora e depois você religa.',
  },
  {
    id: 'maint-sifao-pia',
    title: 'Limpar copo do sifão da cozinha',
    frequencyLabel: 'A cada 120 dias',
    intervalDays: 120,
    xpReward: 45,
    tip: 'Evita entupimento súbito e mau cheiro tirando a gordura acumulada antes que endureça.',
  },
  {
    id: 'maint-gas-hose',
    title: 'Conferir validade da mangueira do gás',
    frequencyLabel: 'A cada 180 dias',
    intervalDays: 180,
    xpReward: 50,
    tip: 'Verifique a data gravada na mangueira e o aperto das abraçadeiras com espuma de sabão.',
  },
];

export interface ToolboxItemDef {
  id: string;
  name: string;
  spec: string;
  essential: boolean;
}

export const TOOLBOX_ITEMS: ToolboxItemDef[] = [
  { id: 'tb-philips', name: 'Chave Philips média', spec: 'Ponta PH2 · cabo isolado', essential: true },
  { id: 'tb-fenda', name: 'Chave de fenda média', spec: '3/16" × 4"', essential: true },
  { id: 'tb-alicate', name: 'Alicate universal isolado', spec: '8" · isolamento 1000V', essential: true },
  { id: 'tb-chave-teste', name: 'Chave teste de tensão', spec: '100V – 500V', essential: true },
  { id: 'tb-fita-isolante', name: 'Fita isolante antichama', spec: '19 mm × 10 m', essential: true },
  { id: 'tb-veda-rosca', name: 'Fita veda-rosca PTFE', spec: '18 mm × 10 m', essential: true },
  { id: 'tb-trena', name: 'Trena métrica', spec: '5 metros com trava', essential: true },
  { id: 'tb-martelo', name: 'Martelo de unha', spec: '25 mm ou 27 mm', essential: false },
  { id: 'tb-chave-inglesa', name: 'Chave inglesa ajustável', spec: '8" ou 10"', essential: false },
  { id: 'tb-furadeira', name: 'Furadeira com impacto', spec: 'Mandril 1/2" + brocas vídea 6/8 mm', essential: false },
  { id: 'tb-estilete', name: 'Estilete reforçado', spec: 'Lâmina 18 mm', essential: false },
  { id: 'tb-fita-crepe', name: 'Fita crepe larga', spec: '24 mm × 50 m', essential: false },
];

export interface UserLevelDef {
  level: number;
  title: string;
  minXp: number;
}

export const USER_LEVELS: UserLevelDef[] = [
  { level: 1, title: 'Não sabe trocar uma lâmpada', minXp: 0 },
  { level: 2, title: 'Aprendiz da caixa de ferramentas', minXp: 100 },
  { level: 3, title: 'Resolve sem pânico', minXp: 260 },
  { level: 4, title: 'Marido de aluguel da própria casa', minXp: 480 },
  { level: 5, title: 'Mestre de obras de fim de semana', minXp: 760 },
];

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  isUnlocked: (bundle: AccountDataBundle) => boolean;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'ach-first-repair',
    title: 'Mão na massa',
    description: 'Concluiu seu primeiro guia de reparo em casa.',
    isUnlocked: (b) => Object.values(b.repairs).some((r) => r.completed),
  },
  {
    id: 'ach-electric',
    title: 'Disjuntor dominado',
    description: 'Resolveu um reparo elétrico com segurança (chuveiro ou tomada).',
    isUnlocked: (b) =>
      Boolean(b.repairs['chuveiro-frio']?.completed || b.repairs['trocar-tomada']?.completed),
  },
  {
    id: 'ach-plumbing',
    title: 'Zero vazamento',
    description: 'Concluiu um reparo hidráulico (pia, torneira ou descarga).',
    isUnlocked: (b) =>
      Boolean(
        b.repairs['pia-entupida']?.completed ||
          b.repairs['torneira-pingando']?.completed ||
          b.repairs['descarga']?.completed
      ),
  },
  {
    id: 'ach-toolbox-5',
    title: 'Caixa armada',
    description: 'Marcou pelo menos 5 itens na caixa de ferramentas virtual.',
    isUnlocked: (b) => Object.values(b.toolbox).filter((t) => t.owned).length >= 5,
  },
  {
    id: 'ach-maintenance',
    title: 'Casa em dia',
    description: 'Completou o primeiro lembrete preventivo de manutenção.',
    isUnlocked: (b) => Object.values(b.maintenance).some((m) => m.completions > 0),
  },
  {
    id: 'ach-student',
    title: 'Teoria na prática',
    description: 'Marcou pelo menos 6 aulas concluídas nas trilhas de cursos.',
    isUnlocked: (b) => Object.values(b.lessons).filter((l) => l.completed).length >= 6,
  },
];

export interface AccountProgressSummary {
  xp: number;
  currentLevel: UserLevelDef;
  nextLevel: UserLevelDef | null;
  levelProgressPct: number;
  completedRepairsCount: number;
  totalRepairsCount: number;
  totalLessonsCompleted: number;
  totalLessonsCount: number;
  totalSavedBrl: number;
  overallProgressPct: number;
  unlockedAchievementsCount: number;
}

export function computeAccountProgress(bundle: AccountDataBundle): AccountProgressSummary {
  const completedRepairs = Object.values(bundle.repairs).filter((r) => r.completed);
  const completedRepairsCount = completedRepairs.length;
  const totalRepairsCount = REPAIR_GUIDES.length;

  const totalSavedBrl = completedRepairs.reduce((sum, rec) => {
    const guide = REPAIR_GUIDES.find((g) => g.id === rec.guide_id);
    return sum + (guide?.savingsValue ?? 0);
  }, 0);

  const totalLessonsCompleted = Object.values(bundle.lessons).filter((l) => l.completed).length;
  const totalLessonsCount = COURSE_MODULES.reduce((acc, m) => acc + m.lessons.length, 0);

  const ownedToolsCount = Object.values(bundle.toolbox).filter((t) => t.owned).length;

  const maintenanceXp = MAINTENANCE_TASKS.reduce((sum, task) => {
    const rec = bundle.maintenance[task.id];
    return sum + (rec?.completions ?? 0) * task.xpReward;
  }, 0);

  const xp =
    completedRepairsCount * 80 +
    totalLessonsCompleted * 25 +
    ownedToolsCount * 15 +
    maintenanceXp;

  let currentLevel = USER_LEVELS[0];
  for (const lvl of USER_LEVELS) {
    if (xp >= lvl.minXp) {
      currentLevel = lvl;
    }
  }

  const nextIndex = USER_LEVELS.findIndex((l) => l.level === currentLevel.level) + 1;
  const nextLevel = nextIndex < USER_LEVELS.length ? USER_LEVELS[nextIndex] : null;

  const levelProgressPct = nextLevel
    ? Math.min(
        100,
        Math.round(
          ((xp - currentLevel.minXp) / Math.max(1, nextLevel.minXp - currentLevel.minXp)) * 100
        )
      )
    : 100;

  const overallTotal = totalRepairsCount + totalLessonsCount;
  const overallDone = completedRepairsCount + totalLessonsCompleted;
  const overallProgressPct =
    overallTotal > 0 ? Math.round((overallDone / overallTotal) * 100) : 0;

  const unlockedAchievementsCount = ACHIEVEMENTS.filter((a) => a.isUnlocked(bundle)).length;

  return {
    xp,
    currentLevel,
    nextLevel,
    levelProgressPct,
    completedRepairsCount,
    totalRepairsCount,
    totalLessonsCompleted,
    totalLessonsCount,
    totalSavedBrl,
    overallProgressPct,
    unlockedAchievementsCount,
  };
}
