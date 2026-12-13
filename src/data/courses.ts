import type { MascotPose } from '../components/MascotBubble';

export interface CourseLesson {
  id: string;
  title: string;
  summary: string;
  checklistNote: string;
}

export interface CourseModule {
  id: string;
  moduleNumber: number;
  title: string;
  subtitle: string;
  mascotLine: string;
  pose: MascotPose;
  lessons: CourseLesson[];
}

export const COURSE_MODULES: CourseModule[] = [
  {
    id: 'mod-1-eletrica',
    moduleNumber: 1,
    title: 'Sobrevivência elétrica',
    subtitle: 'Trabalhe sem choque, sem curto e sem queimar aparelho',
    mascotLine:
      'Na elétrica não tem chute: primeiro você entende o quadro de disjuntores, depois mexe no resto com segurança.',
    pose: 'pointing',
    lessons: [
      {
        id: 'm1-disjuntores',
        title: 'Disjuntores e quadro de luz',
        summary: 'Como identificar cada circuito, diferenciar DR de disjuntor comum e desligar o circuito certo.',
        checklistNote: 'Identifiquei o disjuntor geral e o do chuveiro no meu quadro.',
      },
      {
        id: 'm1-resistencia',
        title: 'Resistência de chuveiro',
        summary: 'Conferir tensão (127V/220V), encaixar terminais sem forçar e encher o copo com água fria antes de ligar.',
        checklistNote: 'Sei trocar a resistência sem queimar a peça na primeira ligada.',
      },
      {
        id: 'm1-tomadas',
        title: 'Tomadas (10A e 20A)',
        summary: 'Diferença de pino fino e pino grosso, fio fase, neutro, terra e aperto firme nos bornes.',
        checklistNote: 'Sei escolher tomada 10A ou 20A e conectar os três fios.',
      },
      {
        id: 'm1-interruptores',
        title: 'Interruptores simples e paralelo',
        summary: 'Como o retorno vai pra lâmpada e como substituir um interruptor gasto ou travado.',
        checklistNote: 'Sei desligar o circuito e identificar fase e retorno no interruptor.',
      },
      {
        id: 'm1-luminarias',
        title: 'Luminárias e plafons',
        summary: 'Fixar suporte no teto, fazer emenda bem isolada ou usar conector Wago sem deixar fio frouxo.',
        checklistNote: 'Sei instalar luminária usando conector ou emenda isolada.',
      },
      {
        id: 'm1-multimetro',
        title: 'Multímetro na prática',
        summary: 'Medir tensão AC na tomada, testar continuidade de resistência e conferir se a bateria ainda presta.',
        checklistNote: 'Sei colocar na escala certa (ACV) para checar 127V ou 220V.',
      },
    ],
  },
  {
    id: 'mod-2-hidraulica',
    moduleNumber: 2,
    title: 'Hidráulica sem alagamento',
    subtitle: 'Controle registro, vedação e desentupimento sem quebrar parede',
    mascotLine:
      'Hidráulica bem feita não usa força bruta: é registro fechado, borracha certa e fita veda-rosca pro lado certo.',
    pose: 'bathroom',
    lessons: [
      {
        id: 'm2-reparo-registro',
        title: 'Reparo de torneira e registro',
        summary: 'Trocar carrapeta, reparo 1/4 de volta e reconhecer estria padrão Deca ou Docol.',
        checklistNote: 'Sei fechar o registro e trocar o reparo sem riscar o acabamento.',
      },
      {
        id: 'm2-sifao',
        title: 'Sifão de pia e tanque',
        summary: 'Soltar o copo para limpeza, posicionar a curva que bloqueia mau cheiro e evitar vazamento na rosca.',
        checklistNote: 'Sei limpar o sifão e montar o anel de vedação sem vazar.',
      },
      {
        id: 'm2-boia-caixa',
        title: 'Boia da caixa acoplada',
        summary: 'Regular altura da água 2 cm abaixo do tubo ladrão e trocar obturador que deixa o vaso escorrendo.',
        checklistNote: 'Sei ajustar a boia da caixa acoplada e parar vazamento interno.',
      },
      {
        id: 'm2-veda-rosca',
        title: 'Fita veda-rosca do jeito certo',
        summary: 'Aplicar de 4 a 6 voltas no sentido horário acompanhando o aperto para não desenrolar.',
        checklistNote: 'Sei passar veda-rosca no sentido correto sem excesso.',
      },
    ],
  },
  {
    id: 'mod-3-paredes',
    moduleNumber: 3,
    title: 'Paredes, furos e fixação',
    subtitle: 'Furo limpo, bucha certa e peso seguro em qualquer parede',
    mascotLine:
      'Parede oca, alvenaria e drywall pedem buchas diferentes. Acertando a dupla broca + bucha, nada cai.',
    pose: 'tv',
    lessons: [
      {
        id: 'm3-brocas',
        title: 'Brocas (vídea, aço rápido e madeira)',
        summary: 'Reconhecer a ponta certa pela cor e formato e quando ligar ou desligar o impacto da furadeira.',
        checklistNote: 'Sei diferenciar broca de parede, metal e madeira.',
      },
      {
        id: 'm3-bucha-parafuso',
        title: 'Bucha e parafuso por tipo de parede',
        summary: 'Tijolo maciço, bloco furado (bucha FU/universal) e drywall (bucha basculante ou borboleta).',
        checklistNote: 'Sei escolher a bucha correta conforme o material da parede.',
      },
      {
        id: 'm3-suporte-tv',
        title: 'Suporte de TV seguro',
        summary: 'Conferir padrão VESA, altura ergonômica, nivelamento com o app e aperto de parafusos sextavados.',
        checklistNote: 'Sei instalar suporte de TV nivelado e travado com segurança.',
      },
      {
        id: 'm3-prateleiras',
        title: 'Prateleiras alinhadas',
        summary: 'Calcular distância entre mãos-francesas para não empenar e alinhar os pontos com nível de bolha.',
        checklistNote: 'Sei marcar dois ou mais pontos nivelados para prateleira.',
      },
      {
        id: 'm3-massa-corrida',
        title: 'Massa corrida em furos e trincas',
        summary: 'Preencher furos de buchas antigas com espátula, aguardar secagem e lixar nivelado com lixa 220.',
        checklistNote: 'Sei tampar furo antigo de bucha deixando a parede lisa.',
      },
    ],
  },
  {
    id: 'mod-4-marcenaria',
    moduleNumber: 4,
    title: 'Marcenaria e ferragens',
    subtitle: 'Portas de armário, gavetas e fechaduras alinhadas em minutos',
    mascotLine:
      'Porta de armário torta e gaveta emperrando se resolvem quase sempre com uma chave Philips e dois giros no parafuso de regulagem.',
    pose: 'pointing',
    lessons: [
      {
        id: 'm4-dobradicas',
        title: 'Dobradiças caneco de armário',
        summary: 'Os dois parafusos de regulagem: um aproxima a porta da lateral, o outro ajusta profundidade e alinhamento.',
        checklistNote: 'Sei alinhar porta de guarda-roupa ou armário pelos parafusos da dobradiça.',
      },
      {
        id: 'm4-corredicas',
        title: 'Corrediças telescópicas de gaveta',
        summary: 'Destravar a trava plástica lateral para sacar a gaveta, limpar roldanas e reapertar parafusos soltos.',
        checklistNote: 'Sei tirar a gaveta pela trava e recolocar sem forçar os trilhos.',
      },
      {
        id: 'm4-fechaduras',
        title: 'Fechaduras e maçanetas',
        summary: 'Reapertar pino da maçaneta bamba, lubrificar cilindro com grafite e ajustar a chapa testa no batente.',
        checklistNote: 'Sei lubrificar fechadura travando e alinhar o trinco no batente.',
      },
    ],
  },
  {
    id: 'mod-5-pintura',
    moduleNumber: 5,
    title: 'Pintura e acabamento',
    subtitle: 'Corte limpo sem manchar piso e vedação caprichada',
    mascotLine:
      'Pintura limpa começa antes de abrir a lata: lona no chão, fita crepe firme e silicone liso com dedo molhado no detergente.',
    pose: 'welcome',
    lessons: [
      {
        id: 'm5-preparar-parede',
        title: 'Preparar parede antes da tinta',
        summary: 'Remover poeira, raspar partes soltas, nivelar imperfeições e aplicar selador quando necessário.',
        checklistNote: 'Sei limpar e preparar a parede para a tinta render e não descascar.',
      },
      {
        id: 'm5-fita-crepe',
        title: 'Fita crepe sem escorrer tinta',
        summary: 'Pressionar bem a borda da fita e puxar em diagonal antes da segunda demão secar completamente.',
        checklistNote: 'Sei aplicar e retirar fita crepe deixando linha reta limpa.',
      },
      {
        id: 'm5-tinta',
        title: 'Diluição e aplicação da tinta',
        summary: 'Seguir diluição em água indicada na lata, recortar cantos com trincha e rolar em W sem excesso.',
        checklistNote: 'Sei diluir tinta acrílica e evitar marcas de rolo na parede.',
      },
      {
        id: 'm5-silicone',
        title: 'Silicone em pia, box e rodapé',
        summary: 'Cortar o bico em 45°, isolar bordas com fita crepe e alisar o cordão de silicone antes de formar película.',
        checklistNote: 'Sei aplicar silicone acético ou neutro com acabamento reto e vedado.',
      },
    ],
  },
];
