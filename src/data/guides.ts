import type { MascotPose } from '../components/MascotBubble';

export type GuideCategory = 'Elétrica' | 'Hidráulica' | 'Fixação' | 'Acabamento';

export type PanelDiagramType =
  | 'breaker-off'
  | 'valve-close'
  | 'shower-resistor'
  | 'water-flush'
  | 'siphon-bucket'
  | 'level-mark'
  | 'drill-wall'
  | 'tv-mount'
  | 'faucet-cartridge'
  | 'toilet-tank'
  | 'outlet-wires'
  | 'paint-wall'
  | 'finish-check';

export interface ComicStepPanel {
  panelNumber: number;
  title: string;
  action: string;
  mascotLine: string;
  pose: MascotPose;
  diagram: PanelDiagramType;
  safetyNote?: string;
}

export interface ShoppingItem {
  id: string;
  technicalName: string;
  exactSpec: string;
  storeClerkNote: string;
  optional?: boolean;
}

export interface RepairGuide {
  id: string;
  title: string;
  shortTitle: string;
  category: GuideCategory;
  duration: string;
  difficulty: 'Fácil' | 'Moderado';
  estimatedPartsCost: string;
  estimatedSavings: string;
  savingsValue: number;
  safetyAlert: string;
  whenToCallPro: string;
  mascotTip: string;
  tools: string[];
  materials: string[];
  shoppingList: ShoppingItem[];
  comicSteps: ComicStepPanel[];
  keywords: string[];
}

export const REPAIR_GUIDES: RepairGuide[] = [
  {
    id: 'chuveiro-frio',
    title: 'Chuveiro frio',
    shortTitle: 'Chuveiro frio',
    category: 'Elétrica',
    duration: '15 min',
    difficulty: 'Fácil',
    estimatedPartsCost: 'R$ 25 a R$ 55',
    estimatedSavings: 'Economia média de R$ 110 a R$ 160',
    savingsValue: 135,
    safetyAlert:
      'Desligue o disjuntor do chuveiro no quadro antes de encostar no aparelho e jamais pise descalço no piso molhado.',
    whenToCallPro:
      'Chame um eletricista se o disjuntor cair na hora que você religar, se houver cheiro de fio derretido dentro da caixa de passagem ou se o conector estiver carbonizado.',
    mascotTip:
      'Quase sempre é só a resistência queimada. Antes de religar a energia, deixe correr água fria por 10 segundos pro bojo encher e não queimar a peça nova.',
    tools: [
      'Chave Philips ou de fenda média',
      'Alicate de bico ou universal isolado',
      'Pano seco',
    ],
    materials: [
      'Resistência compatível com modelo e tensão (127V ou 220V)',
      'Fita isolante antichama (19 mm)',
    ],
    shoppingList: [
      {
        id: 'res-chuveiro',
        technicalName: 'Resistência para chuveiro elétrico',
        exactSpec: 'Modelo exato da marca · Conferir 127V ou 220V e potência (5500W / 6800W / 7500W)',
        storeClerkNote: 'Preciso da resistência original/compatível para o meu modelo de chuveiro, na voltagem e potência da etiqueta.',
      },
      {
        id: 'fita-isolante',
        technicalName: 'Fita isolante antichama PVC',
        exactSpec: '19 mm × 10 m · Classe até 750V',
        storeClerkNote: 'Uma fita isolante antichama 19mm de boa aderência.',
        optional: true,
      },
    ],
    comicSteps: [
      {
        panelNumber: 1,
        title: 'Desligue o disjuntor do banheiro',
        action: 'Vá até o quadro de distribuição e abaixe a chave do disjuntor do chuveiro (ou o geral).',
        mascotLine:
          'Primeiro passo sagrado na elétrica: disjuntor desligado! Confere na chave e abre a torneira do chuveiro pra garantir que está sem esquentar.',
        pose: 'pointing',
        diagram: 'breaker-off',
        safetyNote: 'Nunca troque resistência com o disjuntor ligado, mesmo com o registro fechado.',
      },
      {
        panelNumber: 2,
        title: 'Abra o espalhador e retire a queimada',
        action: 'Desrosqueie a tampa inferior do chuveiro e puxe a resistência antiga com o alicate ou com as mãos secas.',
        mascotLine:
          'Dá uma olhada no arame partido: achamos a culpada! Guarda ela num saquinho pra confirmar o encaixe se ainda for comprar a nova.',
        pose: 'bathroom',
        diagram: 'shower-resistor',
      },
      {
        panelNumber: 3,
        title: 'Encaixe a resistência nova nos pinos',
        action: 'Alinhe os terminais metálicos da resistência nova nos 3 pinos do chuveiro e pressione até firmar sem entortar.',
        mascotLine:
          'Encaixa cada ponta no pino certo até sentir firmeza. Nada de forçar de lado pra não quebrar a base plástica.',
        pose: 'bathroom',
        diagram: 'shower-resistor',
      },
      {
        panelNumber: 4,
        title: 'Deixe correr água fria antes de ligar',
        action: 'Feche o espalhador, abra o registro de água fria por 15 segundos, feche e só então religue o disjuntor.',
        mascotLine:
          'Esse truque salva a resistência nova! Encheu o copo de água fria, tirou o ar, fechou o registro — agora sim pode subir o disjuntor.',
        pose: 'welcome',
        diagram: 'water-flush',
        safetyNote: 'Ligar a resistência seca queima a peça na hora.',
      },
    ],
    keywords: ['chuveiro', 'frio', 'resistência', 'banheiro', 'água gelada', 'disjuntor'],
  },
  {
    id: 'pia-entupida',
    title: 'Pia entupida',
    shortTitle: 'Pia entupida',
    category: 'Hidráulica',
    duration: '15 min',
    difficulty: 'Fácil',
    estimatedPartsCost: 'R$ 0 a R$ 28',
    estimatedSavings: 'Economia média de R$ 120 a R$ 180',
    savingsValue: 150,
    safetyAlert:
      'Nunca misture soda cáustica com desentupidores químicos; além do risco de queimadura, o calor deforma canos de PVC.',
    whenToCallPro:
      'Chame um encanador se a água continuar voltando pelo ralo mesmo com o sifão limpo e solto, indicando entupimento fundo na tubulação da parede ou caixa de gordura.',
    mascotTip:
      'Coloca um balde embaixo e limpa o copo do sifão. Resolve 9 de cada 10 pias paradas sem gastar nada em produto químico.',
    tools: ['Balde médio', 'Luva de borracha', 'Escova velha ou pano'],
    materials: ['Sifão sanfonado universal (caso o antigo esteja rachado)', 'Anel de borracha 1.1/2"'],
    shoppingList: [
      {
        id: 'sifao-universal',
        technicalName: 'Sifão sanfonado universal com copo ou direto',
        exactSpec: 'Entrada 7/8" e 1.1/2" · Saída DN 38 / 40 / 48 / 50 mm',
        storeClerkNote: 'Quero um sifão sanfonado universal completo para pia com anéis de vedação.',
        optional: true,
      },
    ],
    comicSteps: [
      {
        panelNumber: 1,
        title: 'Feche o registro e posicione o balde',
        action: 'Feche o registro da pia (ou geral) para evitar água caindo por acidente e coloque o balde bem embaixo do sifão.',
        mascotLine:
          'Primeiro fecha o registro pra ninguém abrir a torneira no susto e já encaixa o balde embaixo do sifão pra não molhar o armário.',
        pose: 'pointing',
        diagram: 'valve-close',
      },
      {
        panelNumber: 2,
        title: 'Solte o copo ou a porca do sifão',
        action: 'Desrosqueie no sentido anti-horário o copo inferior ou a porca que liga o sifão à válvula da pia.',
        mascotLine:
          'Gira com a mão mesmo, sem alicate pra não trincar o plástico. Deixa a água suja escorrer toda dentro do balde.',
        pose: 'bathroom',
        diagram: 'siphon-bucket',
      },
      {
        panelNumber: 3,
        title: 'Limpe a gordura e restos acumulados',
        action: 'Retire a sujeira do copo e da curva do sifão usando papel-toalha e lave com água e detergente neutro.',
        mascotLine:
          'É aí que a gordura vira pedra e trava tudo! Tira tudo com papel antes de jogar água, pra não mandar resto pro ralo.',
        pose: 'bathroom',
        diagram: 'siphon-bucket',
      },
      {
        panelNumber: 4,
        title: 'Confira o anel de borracha e teste',
        action: 'Encaixe o anel de borracha plano, rosqueie firme com as mãos, abra o registro e deixe correr água olhando por vazamentos.',
        mascotLine:
          'Passa o dedo seco embaixo da rosca com a torneira aberta. Seco? Resolvido com zero sujeira no chão!',
        pose: 'welcome',
        diagram: 'finish-check',
      },
    ],
    keywords: ['pia', 'entupida', 'sifão', 'ralo', 'cozinha', 'água parada'],
  },
  {
    id: 'pendurar-quadro',
    title: 'Pendurar quadro',
    shortTitle: 'Pendurar quadro',
    category: 'Fixação',
    duration: '10 min',
    difficulty: 'Fácil',
    estimatedPartsCost: 'R$ 6 a R$ 15',
    estimatedSavings: 'Economia média de R$ 80 a R$ 120',
    savingsValue: 100,
    safetyAlert:
      'Nunca fure na mesma linha vertical ou horizontal de tomadas, interruptores ou registros de água.',
    whenToCallPro:
      'Chame um montador se o espelho ou quadro pesar mais de 20 kg ou se a parede for de drywall sem localização de montante metálico.',
    mascotTip:
      'Usa o Nível aqui do app antes de furar. Um furo milímetros fora já deixa o quadro torto na sala.',
    tools: ['Furadeira com impacto', 'Broca de vídea 6 mm', 'Nível do app', 'Lápis e fita crepe'],
    materials: ['Bucha plástica S6 (6 mm)', 'Parafuso cabeça chata 4,0 × 40 mm'],
    shoppingList: [
      {
        id: 'kit-bucha-6',
        technicalName: 'Bucha de nylon S6 com parafuso phillips',
        exactSpec: 'Bucha 6 mm · Parafuso 4,0 × 40 mm (alvenaria comum)',
        storeClerkNote: 'Preciso de bucha 6mm para alvenaria com parafuso compatível (4,0 x 40mm).',
      },
    ],
    comicSteps: [
      {
        panelNumber: 1,
        title: 'Confira fiação e marque a altura',
        action: 'Olhe tomadas e registros na parede para fugir da linha reta deles e marque a altura desejada (centro a cerca de 1,60 m).',
        mascotLine:
          'Olho vivo nas tomadas da parede! Nunca fura reto acima ou abaixo delas. Faz a primeira marquinha de lápis bem leve.',
        pose: 'pointing',
        diagram: 'level-mark',
      },
      {
        panelNumber: 2,
        title: 'Alinhe com o nível do app',
        action: 'Se o quadro tiver dois ganchos, use o Nível do Resolve em Casa para marcar o segundo ponto perfeitamente alinhado.',
        mascotLine:
          'Pega o nível aqui no app, encosta na régua ou na moldura e marca o segundo furo. Quadro torto nunca mais!',
        pose: 'tv',
        diagram: 'level-mark',
      },
      {
        panelNumber: 3,
        title: 'Fure com envelope coletor de pó',
        action: 'Cole um envelope ou pedaço de papel dobrado com fita crepe abaixo da marca e fure até a profundidade da bucha 6 mm.',
        mascotLine:
          'Cola uma fita na broca medindo o tamanho da bucha e um papelzinho embaixo pro pó cair dentro. Limpeza garantida.',
        pose: 'pointing',
        diagram: 'drill-wall',
      },
      {
        panelNumber: 4,
        title: 'Coloque a bucha e o parafuso',
        action: 'Empurre a bucha até nivelar com a parede, aperte o parafuso deixando 5 mm da cabeça para fora e pendure o quadro.',
        mascotLine:
          'Deixa a pontinha do parafuso pra fora pro gancho travar firme. Dá um passinho pra trás e confere o visual!',
        pose: 'welcome',
        diagram: 'finish-check',
      },
    ],
    keywords: ['quadro', 'parede', 'bucha', 'parafuso', 'decoração', 'nível'],
  },
  {
    id: 'tv-na-parede',
    title: 'TV na parede',
    shortTitle: 'TV na parede',
    category: 'Fixação',
    duration: '30 min',
    difficulty: 'Moderado',
    estimatedPartsCost: 'R$ 15 a R$ 95',
    estimatedSavings: 'Economia média de R$ 150 a R$ 250',
    savingsValue: 200,
    safetyAlert:
      'Parede de gesso acartonado (drywall) exige bucha basculante ou fixação no montante; bucha comum de parede não segura TV.',
    whenToCallPro:
      'Chame um instalador se a parede for de drywall sem reforço interno, painel de MDF fino ou TV acima de 65 polegadas com suporte articulado pesado.',
    mascotTip:
      'Pede ajuda pra outra pessoa só nos 30 segundos de encaixar a TV no suporte. Alinhamento com o nível do app antes de furar evita retrabalho.',
    tools: ['Furadeira com impacto', 'Broca de vídea 8 mm ou 10 mm', 'Chave de boca 10/13 mm', 'Nível do app'],
    materials: ['Suporte padrão VESA compatível com a TV', 'Buchas 8 mm ou 10 mm e parafusos sextavados'],
    shoppingList: [
      {
        id: 'bucha-tv-8',
        technicalName: 'Conjunto bucha nylon S8 ou S10 + parafuso sextavado',
        exactSpec: 'Bucha 8 mm (até 43") ou 10 mm (50"+) · Parafuso sextavado 6 × 50 mm + arruela',
        storeClerkNote: 'Preciso de buchas 8mm ou 10mm reforçadas para alvenaria com parafuso sextavado e arruela para suporte de TV.',
      },
    ],
    comicSteps: [
      {
        panelNumber: 1,
        title: 'Fixe as hastes atrás da TV',
        action: 'Com a TV deitada sobre um cobertor na cama ou sofá, aparafuse as hastes verticais do suporte nos furos VESA traseiros.',
        mascotLine:
          'Apoia a tela em cima de uma colcha macia e usa exatamente os parafusos que vieram no kit pra não forçar o fundo da TV.',
        pose: 'tv',
        diagram: 'tv-mount',
      },
      {
        panelNumber: 2,
        title: 'Marque e nivele a base na parede',
        action: 'Posicione a placa da parede na altura dos olhos sentado no sofá, nivele com o celular e marque os 4 furos.',
        mascotLine:
          'Confere na bolha do nível antes de riscar os 4 pontos. Olha também se não tem tomada bem atrás do lugar do furo.',
        pose: 'tv',
        diagram: 'level-mark',
      },
      {
        panelNumber: 3,
        title: 'Fure e aperte os parafusos sextavados',
        action: 'Fure com broca 8 mm ou 10 mm, empurre as buchas até o fundo e aperte os parafusos sextavados com chave de boca.',
        mascotLine:
          'Bucha tem que entrar justa até a parede, sem rodar solta! Aperta o sextavado até a base ficar travada igual rocha.',
        pose: 'pointing',
        diagram: 'drill-wall',
      },
      {
        panelNumber: 4,
        title: 'Encaixe a TV em duas pessoas e trave',
        action: 'Com ajuda de outra pessoa, encaixe os ganchos na base fixa e aperte os parafusos de trava inferiores.',
        mascotLine:
          'Essa parte é em dupla: um guia e o outro encaixa. Travou os parafusos de baixo? Só ligar os cabos e curtir!',
        pose: 'welcome',
        diagram: 'tv-mount',
      },
    ],
    keywords: ['tv', 'televisão', 'suporte', 'parede', 'sala', 'painel'],
  },
  {
    id: 'torneira-pingando',
    title: 'Torneira pingando',
    shortTitle: 'Torneira pingando',
    category: 'Hidráulica',
    duration: '20 min',
    difficulty: 'Fácil',
    estimatedPartsCost: 'R$ 8 a R$ 35',
    estimatedSavings: 'Economia média de R$ 110 a R$ 160',
    savingsValue: 135,
    safetyAlert:
      'Nunca solte o mecanismo da torneira sem antes fechar o registro do cômodo ou o registro geral.',
    whenToCallPro:
      'Chame um encanador se a sede interna de metal na parede estiver trincada ou espanada, deixando vazar mesmo após trocar o reparo.',
    mascotTip:
      'Leva o reparo antigo na loja de materiais de construção ou usa o botão Mostrar na loja: existem tamanhos 1/2 e 3/4 com estrias diferentes.',
    tools: ['Chave inglesa ou alicate de pressão com pano', 'Chave Philips pequena', 'Pano limpo'],
    materials: ['Carrapeta ou reparo MVS / 1/4 de volta compatível', 'Fita veda-rosca 18 mm'],
    shoppingList: [
      {
        id: 'reparo-torneira',
        technicalName: 'Reparo de torneira / registro de pressão (carrapeta ou 1/4 de volta)',
        exactSpec: 'Bitola 1/2" ou 3/4" · Conferir padrão de estria (Deca 16 estrias ou Docol 20 estrias)',
        storeClerkNote: 'Preciso do reparo/mecanismo de vedação para torneira ou registro de pressão (1/2 ou 3/4, padrão Deca/Docol).',
      },
      {
        id: 'veda-rosca',
        technicalName: 'Fita veda-rosca PTFE',
        exactSpec: '18 mm × 10 m (alta densidade)',
        storeClerkNote: 'Uma fita veda-rosca 18mm padrão.',
      },
    ],
    comicSteps: [
      {
        panelNumber: 1,
        title: 'Feche o registro de água',
        action: 'Feche o registro geral do banheiro ou cozinha e abra a torneira até parar de sair água e aliviar a pressão.',
        mascotLine:
          'Primeiro fecha o registro! Depois abre a torneira pra tirar a pressão do cano e não tomar banho na hora de soltar o miolo.',
        pose: 'pointing',
        diagram: 'valve-close',
      },
      {
        panelNumber: 2,
        title: 'Retire a canopla e solte o reparo',
        action: 'Tire a tampinha do volante, solte o parafuso central e desrosqueie o castelo interno com a chave inglesa protegida por pano.',
        mascotLine:
          'Enrola um pano antes de colocar a chave inglesa pro cromado da torneira não riscar!',
        pose: 'bathroom',
        diagram: 'faucet-cartridge',
      },
      {
        panelNumber: 3,
        title: 'Troque a carrapeta ou reparo completo',
        action: 'Substitua a borrachinha gasta (carrapeta) ou o cartucho inteiro, dê 4 voltas de veda-rosca na rosca externa e rosqueie de volta.',
        mascotLine:
          'Passa a fita veda-rosca no sentido horário (a favor do aperto). Rosqueia firme, mas sem esmagar a borracha.',
        pose: 'bathroom',
        diagram: 'faucet-cartridge',
      },
      {
        panelNumber: 4,
        title: 'Reabra o registro e confira a vedação',
        action: 'Monte o volante, reabra o registro devagar e feche a torneira para confirmar que o gotejamento acabou.',
        mascotLine:
          'Seca o bico com papel e espera 30 segundos. Nenhuma gota? Mais uma economia no bolso!',
        pose: 'welcome',
        diagram: 'finish-check',
      },
    ],
    keywords: ['torneira', 'pingando', 'vazamento', 'gotejando', 'vedação', 'registro'],
  },
  {
    id: 'descarga',
    title: 'Descarga',
    shortTitle: 'Descarga',
    category: 'Hidráulica',
    duration: '20 min',
    difficulty: 'Fácil',
    estimatedPartsCost: 'R$ 18 a R$ 65',
    estimatedSavings: 'Economia média de R$ 130 a R$ 190',
    savingsValue: 160,
    safetyAlert:
      'Feche o registro da caixa acoplada (rabicho na parede) antes de soltar a torre de entrada.',
    whenToCallPro:
      'Chame um encanador se o vazamento for na válvula de parede (Hydra) embutida dentro do azulejo ou se houver rachadura na louça da caixa.',
    mascotTip:
      'Se a água não para de escorrer pro vaso, 80% das vezes é só o obturador de silicone ressecado no fundo da caixa acoplada.',
    tools: ['Pano seco', 'Alicate simples', 'Esponja limpa'],
    materials: ['Obturador (flap) universal de silicone para caixa acoplada', 'Anel ou torre de entrada (se necessário)'],
    shoppingList: [
      {
        id: 'obturador-caixa',
        technicalName: 'Obturador de silicone universal para caixa acoplada',
        exactSpec: 'Diâmetro padrão 2" (50 mm) · Com correntinha de regulagem',
        storeClerkNote: 'Preciso de um obturador (comporta) universal de silicone 2 polegadas com correntinha para caixa acoplada.',
      },
    ],
    comicSteps: [
      {
        panelNumber: 1,
        title: 'Feche o registro lateral da caixa',
        action: 'Feche a torneirinha (registro) ligada ao flexível na parede ao lado do vaso e dê uma descarga para esvaziar a caixa.',
        mascotLine:
          'Primeiro fecha o registro que alimenta a caixa acoplada e aperta o botão pra esvaziar. Assim você trabalha com tudo visível.',
        pose: 'pointing',
        diagram: 'valve-close',
      },
      {
        panelNumber: 2,
        title: 'Retire a tampa e avalie o obturador',
        action: 'Apoie a tampa de louça no chão sobre um pano e olhe a borracha circular no fundo da caixa.',
        mascotLine:
          'Cuidado onde apoia a tampa de louça! Olha no fundo: se a borracha estiver ondulada ou soltando tinta preta, precisa trocar.',
        pose: 'bathroom',
        diagram: 'toilet-tank',
      },
      {
        panelNumber: 3,
        title: 'Limpe a sede e troque o obturador',
        action: 'Limpe a borda plástica onde o obturador encosta, encaixe a peça nova nos pinos laterais e prenda a correntinha sem folga exagerada.',
        mascotLine:
          'Passa uma esponja onde o tampão assenta pra tirar limo. A corrente tem que ficar quase esticada, com um dedinho de folga.',
        pose: 'bathroom',
        diagram: 'toilet-tank',
      },
      {
        panelNumber: 4,
        title: 'Reabra o registro e regule o nível',
        action: 'Abra o registro e confira se a boia para a água cerca de 2 cm abaixo do tubo ladrão central.',
        mascotLine:
          'Olha se a água parou abaixo do cano do meio e se não escorre fiozinho no vaso. Caixa silenciosa e conta de água salva!',
        pose: 'welcome',
        diagram: 'finish-check',
      },
    ],
    keywords: ['descarga', 'vaso', 'caixa acoplada', 'água correndo', 'banheiro'],
  },
  {
    id: 'furar-parede',
    title: 'Furar parede',
    shortTitle: 'Furar parede',
    category: 'Fixação',
    duration: '10 min',
    difficulty: 'Fácil',
    estimatedPartsCost: 'R$ 5 a R$ 18',
    estimatedSavings: 'Economia média de R$ 80 a R$ 110',
    savingsValue: 95,
    safetyAlert:
      'Use óculos de proteção e nunca fure na faixa vertical/horizontal de tomadas, interruptores ou registros hidráulicos.',
    whenToCallPro:
      'Pare imediatamente e chame um profissional se a broca bater em metal duro, sair água, ou cair o disjuntor durante a furação.',
    mascotTip:
      'A broca tem que ser exatamente do mesmo número da bucha! Se a bucha é 6 mm, a broca é 6 mm de vídea.',
    tools: ['Furadeira com função impacto', 'Broca de vídea (6 mm ou 8 mm)', 'Óculos de proteção', 'Fita crepe'],
    materials: ['Buchas de nylon compatíveis com a broca', 'Parafusos adequados ao peso'],
    shoppingList: [
      {
        id: 'broca-videa-6-8',
        technicalName: 'Broca de vídea para concreto/alvenaria + buchas nylon',
        exactSpec: 'Broca 6 mm ou 8 mm (ponta de vídea) · Bucha S6 ou S8 com aba',
        storeClerkNote: 'Preciso de uma broca de vídea para parede (6mm ou 8mm) junto com buchas de nylon com aba do mesmo tamanho.',
      },
    ],
    comicSteps: [
      {
        panelNumber: 1,
        title: 'Verifique a zona segura da parede',
        action: 'Cheque os dois lados da parede para confirmar que não há caixa de luz ou registros passando no alinhamento do furo.',
        mascotLine:
          'Bate de leve com o dedo e olha tomada e torneira nos dois lados da parede. Evitou as faixas de risco? Bora marcar!',
        pose: 'pointing',
        diagram: 'level-mark',
      },
      {
        panelNumber: 2,
        title: 'Marque a profundidade na broca',
        action: 'Encoste a bucha ao lado da broca e enrole uma volta de fita crepe na broca mostrando onde parar de furar.',
        mascotLine:
          'Esse pedaço de fita na broca é seu limitador! Quando a fita encostar na parede, você sabe que chegou na medida certa.',
        pose: 'pointing',
        diagram: 'drill-wall',
      },
      {
        panelNumber: 3,
        title: 'Inicie devagar e ative o impacto',
        action: 'Comece sem impacto só para marcar o reboco sem escorregar; depois ligue o martelete segurando firme a 90 graus.',
        mascotLine:
          'Mão firme perpendicular à parede, sem inclinar pro lado pro furo não alargar e deixar a bucha frouxa.',
        pose: 'tv',
        diagram: 'drill-wall',
        safetyNote: 'Mantenha óculos de proteção contra fragmentos de reboco.',
      },
      {
        panelNumber: 4,
        title: 'Limpe o furo e assente a bucha',
        action: 'Sopre ou aspire o pó do furo e empurre a bucha com leves batidinhas até ficar rente à parede.',
        mascotLine:
          'Tirou o pó e encaixou a bucha rente? Agora o parafuso vai entrar apertado e segurar peso de verdade.',
        pose: 'welcome',
        diagram: 'finish-check',
      },
    ],
    keywords: ['furar', 'parede', 'furadeira', 'broca', 'bucha', 'poeira'],
  },
  {
    id: 'trocar-tomada',
    title: 'Trocar tomada',
    shortTitle: 'Trocar tomada',
    category: 'Elétrica',
    duration: '20 min',
    difficulty: 'Moderado',
    estimatedPartsCost: 'R$ 15 a R$ 35',
    estimatedSavings: 'Economia média de R$ 110 a R$ 150',
    savingsValue: 130,
    safetyAlert:
      'Desligue o disjuntor e confirme com chave teste ou abajur que não há corrente elétrica antes de tocar nos fios.',
    whenToCallPro:
      'Chame um eletricista se os fios estiverem rígidos e quebradiços, com isolamento derretido ou se houver mais de 4 fios embolados sem identificação na caixa.',
    mascotTip:
      'Antes de soltar qualquer parafuso, tira uma foto dos fios com o celular. Na hora de montar a tomada nova não fica dúvida nenhuma.',
    tools: ['Chave teste', 'Chave de fenda e Philips isoladas', 'Alicate desencapador ou universal'],
    materials: ['Conjunto tomada padrão NBR 14136 (10A uso geral ou 20A pino grosso)', 'Fita isolante'],
    shoppingList: [
      {
        id: 'tomada-nbr',
        technicalName: 'Conjunto tomada 2P+T padrão brasileiro NBR 14136',
        exactSpec: '10A (eletrodomésticos leves) ou 20A (micro-ondas, fritadeira, ferro) · 250V · Caixa 4×2',
        storeClerkNote: 'Quero um conjunto completo de tomada 2P+T padrão NBR 14136 com placa 4x2 (especificar 10A ou 20A).',
      },
    ],
    comicSteps: [
      {
        panelNumber: 1,
        title: 'Desligue o disjuntor e teste a tomada',
        action: 'Desligue o disjuntor das tomadas no quadro e teste ligando um carregador ou chave teste na tomada que vai trocar.',
        mascotLine:
          'Primeiro de tudo: disjuntor desligado e teste na tomada! Só encosta a chave quando tiver 100% de certeza que não tem energia.',
        pose: 'pointing',
        diagram: 'breaker-off',
        safetyNote: 'Use calçado com sola de borracha durante todo o serviço.',
      },
      {
        panelNumber: 2,
        title: 'Retire o espelho e fotografe os fios',
        action: 'Desencaixe a tampa plástica, solte os dois parafusos da caixa 4×2 e tire uma foto clara de onde entra cada fio.',
        mascotLine:
          'Tira uma foto agora! O fio verde/amarelo é o terra do meio; fase e neutro vão nas laterais.',
        pose: 'pointing',
        diagram: 'outlet-wires',
      },
      {
        panelNumber: 3,
        title: 'Transfira os fios e aperte bem',
        action: 'Solte um fio por vez, encaixe nos bornes da tomada nova sem deixar cobre exposto fora do borne e aperte com firmeza.',
        mascotLine:
          'Fio frouxo dá mau contato e esquenta! Puxa de leve cada fio depois de apertar pra ter certeza que travou.',
        pose: 'pointing',
        diagram: 'outlet-wires',
      },
      {
        panelNumber: 4,
        title: 'Fixe o suporte e religue o disjuntor',
        action: 'Acomode os fios com cuidado na caixa, alinhe a tomada com o nível, encaixe o espelho e ligue o disjuntor.',
        mascotLine:
          'Dá uma conferida se não ficou torta na parede antes de encaixar o espelho. Religou o disjuntor? Teste final feito!',
        pose: 'welcome',
        diagram: 'finish-check',
      },
    ],
    keywords: ['tomada', 'elétrica', 'fio', 'espelho', 'energia', 'disjuntor'],
  },
  {
    id: 'pintar-parede',
    title: 'Pintar parede',
    shortTitle: 'Pintar parede',
    category: 'Acabamento',
    duration: '45 min',
    difficulty: 'Fácil',
    estimatedPartsCost: 'R$ 65 a R$ 140',
    estimatedSavings: 'Economia média de R$ 220 a R$ 350',
    savingsValue: 280,
    safetyAlert:
      'Mantenha janelas abertas para ventilação e proteja tomadas e interruptores com fita crepe (ou retire os espelhos antes).',
    whenToCallPro:
      'Chame um pintor ou pedreiro antes de pintar se a parede tiver bolhas por infiltração de umidade, mofo recorrente ou reboco esfarelando.',
    mascotTip:
      'O segredo pra parede parecer feita por profissional é cortar os cantos com pincel antes e passar o rolo em W sem apertar contra a parede.',
    tools: ['Rolo antigota 23 cm com cabo', 'Pincel trincha 2" para recorte', 'Bandeja de pintura', 'Lona plástica'],
    materials: ['Tinta acrílica fosca ou acetinada (3,6L cobre ~25 m²)', 'Fita crepe 24 mm', 'Lixa 220 e massa corrida (se houver furinhos)'],
    shoppingList: [
      {
        id: 'kit-pintura',
        technicalName: 'Tinta acrílica + rolo de lã antigota 23 cm + trincha 2"',
        exactSpec: 'Galão 3,6 L acrílico fosco/acetinado · Rolo microfibra 9 mm (parede lisa) · Fita crepe 24 mm',
        storeClerkNote: 'Preciso de um galão 3,6L de tinta acrílica, rolo de microfibra antigota 23cm, trincha 2 polegadas e fita crepe 24mm.',
      },
    ],
    comicSteps: [
      {
        panelNumber: 1,
        title: 'Proteja piso, rodapé e tomadas',
        action: 'Forre o chão com lona, tire os espelhos das tomadas (ou isole com fita crepe) e cole fita no rodapé e cantos.',
        mascotLine:
          'Cinco minutos caprichando na fita crepe e na lona economizam uma hora raspando pingo de tinta no piso depois.',
        pose: 'pointing',
        diagram: 'paint-wall',
      },
      {
        panelNumber: 2,
        title: 'Tampe furinhos e lixe de leve',
        action: 'Passe massa corrida em furos antigos com espátula, espere secar, lixe suavemente com lixa 220 e tire o pó com pano úmido.',
        mascotLine:
          'Parede limpa e lisinha faz a tinta render muito mais e não deixa marca de furo velho aparecendo.',
        pose: 'pointing',
        diagram: 'paint-wall',
      },
      {
        panelNumber: 3,
        title: 'Recorte os cantos e passe o rolo em W',
        action: 'Pinte 5 cm junto aos cantos, teto e rodapés com a trincha; depois preencha o meio com o rolo fazendo movimentos em W.',
        mascotLine:
          'Passa o rolo em W e depois alisa na vertical com a mão leve. Nunca espreme o rolo seco na parede!',
        pose: 'tv',
        diagram: 'paint-wall',
      },
      {
        panelNumber: 4,
        title: 'Segunda demão e retirada da fita',
        action: 'Aguarde o tempo de secagem da lata (cerca de 4 h), aplique a segunda demão e puxe a fita crepe antes da tinta secar duro.',
        mascotLine:
          'Puxa a fita em diagonal com a tinta ainda levemente úmida pro corte sair retinho sem descascar!',
        pose: 'welcome',
        diagram: 'finish-check',
      },
    ],
    keywords: ['pintar', 'parede', 'tinta', 'rolo', 'acabamento', 'quarto', 'sala'],
  },
];

export interface MiniCourse {
  id: string;
  title: string;
  category: string;
  duration: string;
  lessons: number;
  summary: string;
}

export const MINI_COURSES: MiniCourse[] = [
  {
    id: 'curso-ferramentas',
    title: 'Kit básico que resolve tudo',
    category: 'Fundamentos',
    duration: '12 min',
    lessons: 4,
    summary: 'Quais chaves, buchas e fitas realmente vale a pena ter em casa sem gastar à toa.',
  },
  {
    id: 'curso-eletrica',
    title: 'Elétrica segura sem susto',
    category: 'Elétrica',
    duration: '18 min',
    lessons: 5,
    summary: 'Como identificar disjuntores, usar chave teste e trocar tomadas ou chuveiro.',
  },
  {
    id: 'curso-hidraulica',
    title: 'Hidráulica do dia a dia',
    category: 'Hidráulica',
    duration: '15 min',
    lessons: 4,
    summary: 'Registros, veda-rosca na direção certa, sifão e troca de reparo de torneira.',
  },
];
