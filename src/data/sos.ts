export interface SosEmergencyGuide {
  id: 'cano-estourado' | 'energia-metade' | 'chave-quebrada';
  title: string;
  subtitle: string;
  mascotAlert: string;
  immediateSteps: string[];
  doNotDo: string[];
  whenToCallPro: string;
  offlineSummary: string;
}

export const SOS_EMERGENCIES: SosEmergencyGuide[] = [
  {
    id: 'cano-estourado',
    title: 'Estourou um cano',
    subtitle: 'Vazamento forte na parede, pia ou caixa acoplada',
    mascotAlert:
      'Corre direto no registro geral da casa ou no cavalete da rua! Enquanto a pressão estiver aberta a água não para.',
    immediateSteps: [
      'Feche o registro geral do cômodo (em cima da porta ou ao lado do vaso) ou o registro principal do hidrômetro.',
      'Abra uma torneira baixa para aliviar a pressão da tubulação e reduzir o jato no ponto rompido.',
      'Se a água estiver perto de tomadas ou eletrodomésticos, desligue o disjuntor correspondente antes de secar o piso.',
      'Enrole borracha firme (câmara de ar ou fita autofusão) com braçadeira ou abra o pedido de reforço se for cano embutido.',
    ],
    doNotDo: [
      'Não tente colar cano molhado com cola comum de PVC — ela não adere com água passando.',
      'Não pise em água acumulada perto de fios ou extensões ligadas na tomada.',
    ],
    whenToCallPro:
      'Se o vazamento vier de dentro da parede de alvenaria, coluna do prédio ou tubulação de água quente pressurizada.',
    offlineSummary:
      'SOS ESTOUROU UM CANO: 1) Feche o registro geral ou do hidrômetro. 2) Abra uma torneira baixa para tirar a pressão. 3) Desligue disjuntores próximos se molhar tomadas. 4) Não passe cola PVC com água correndo.',
  },
  {
    id: 'energia-metade',
    title: 'Caiu a energia só de um lado',
    subtitle: 'Metade da casa sem luz ou tomadas fracas (queda de fase)',
    mascotAlert:
      'Se um lado da casa funciona e o outro não, pode ter caído uma fase da rua ou um disjuntor parcial! Desliga geladeira e eletrônicos antes que volte oscilando.',
    immediateSteps: [
      'Vá ao quadro de distribuição e verifique se apenas um dos disjuntores caiu (alavanca no meio ou para baixo).',
      'Tire da tomada aparelhos sensíveis do lado afetado (geladeira, TV, computador, ar-condicionado).',
      'Se todos os disjuntores internos estiverem armados, olhe o disjuntor geral no relógio de entrada (padrão).',
      'Se o disjuntor cair de novo na hora que você religar, deixe desligado: há curto-circuito ou sobrecarga na linha.',
    ],
    doNotDo: [
      'Não fique tentando forçar o disjuntor pra cima se ele estiver esquentando ou dando estalo.',
      'Não mexa dentro do padrão de entrada da concessionária sem proteção ou qualificação.',
    ],
    whenToCallPro:
      'Se todos os disjuntores internos estiverem ligados e mesmo assim só metade da casa tiver energia (possível falta de fase da concessionária ou cabo frouxo no padrão).',
    offlineSummary:
      'SOS CAIU ENERGIA SÓ DE UM LADO: 1) Verifique disjuntores parciais no quadro. 2) Tire eletrônicos e geladeira da tomada. 3) Confira o disjuntor do relógio padrão. 4) Se desarmar de novo ao ligar, não insista e chame eletricista.',
  },
  {
    id: 'chave-quebrada',
    title: 'Chave quebrou na fechadura',
    subtitle: 'Ponta da chave presa dentro do cilindro da porta',
    mascotAlert:
      'Calma! Não tenta empurrar outra chave nem pingar supercola ali dentro. Com um alicate de bico fino ou serrinha fina dá pra puxar sem estragar o miolo.',
    immediateSteps: [
      'Confira se a ponta quebrada aparece pelo menos 2 mm para fora da fenda do cilindro.',
      'Borrife uma gota de óleo lubrificante spray (ou grafite em pó) na fenda para diminuir o atrito.',
      'Use alicate de bico fino ou pinça firme para beliscar a ponta e puxar reto na linha do miolo (sem girar).',
      'Se estiver rente, deslize uma lâmina fina de serra tico-tico com os dentes virados para cima ao lado da chave e puxe devagar.',
    ],
    doNotDo: [
      'Nunca use cola instantânea tentando grudar a outra metade da chave — trava o cilindro inteiro na hora.',
      'Não force o miolo com chave de fenda para não quebrar os pinos internos.',
    ],
    whenToCallPro:
      'Se a ponta estiver travada no fundo com o cilindro girado no meio do caminho, ou se for porta blindada/fechadura multiponto.',
    offlineSummary:
      'SOS CHAVE QUEBRADA: 1) Não use cola instantânea. 2) Lubrifique a fenda com spray ou grafite. 3) Puxe reto com alicate de bico fino se houver ponta visível, ou use lâmina dentada fina inclinada para fora.',
  },
];
