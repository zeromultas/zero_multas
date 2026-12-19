export interface LessonItem {
  id: string;
  number: number;
  title: string;
  duration: string;
  summary: string;
  videoUrl?: string;
  posterUrl?: string;
  sections: Array<{
    heading: string;
    body: string;
  }>;
  checklist: string[];
}

export const LESSONS_LIST: LessonItem[] = [
  {
    id: 'aula-01',
    number: 1,
    title: 'Como instalar e abrir o Zero Multas',
    duration: '2 min',
    summary: 'Coloque o aplicativo na tela inicial do seu celular Android ou iPhone para abrir com 1 toque, mesmo sem internet.',
    sections: [
      {
        heading: 'No Android (Chrome)',
        body: 'Toque no botão "Instalar aplicativo" que aparece na tela inicial ou toque nos três pontinhos (⋮) no canto superior direito do Chrome e escolha "Instalar aplicativo" ou "Adicionar à tela inicial".',
      },
      {
        heading: 'No iPhone (Safari)',
        body: 'Abra o link no Safari (não no navegador interno do Instagram/WhatsApp). Toque no ícone de Compartilhar (quadrado com seta para cima) na barra inferior, role para baixo e toque em "Adicionar à Tela de Início".',
      },
      {
        heading: 'Seus dados ficam seguros no seu aparelho',
        body: 'O Protocolo Zero Multas salva seus casos localmente no celular. Depois da primeira abertura, ele continua abrindo mesmo sem internet. Lembre de fazer um backup na aba "Mais" se for trocar de aparelho.',
      },
    ],
    checklist: [
      'Abrir o aplicativo no navegador principal (Chrome ou Safari)',
      'Adicionar à tela inicial do celular',
      'Testar abrindo pelo ícone do Zero Multas',
    ],
  },
  {
    id: 'aula-02',
    number: 2,
    title: 'Qual documento você recebeu e qual é o seu prazo',
    duration: '4 min',
    summary: 'Entenda em 1 minuto a diferença entre Notificação da Autuação, Notificação da Penalidade e Decisão da JARI.',
    sections: [
      {
        heading: '1. Notificação da Autuação (NA)',
        body: 'É o primeiro aviso. Geralmente NÃO vem com boleto para pagar. Ela abre prazo para duas coisas importantes: Indicação do Real Condutor (se outra pessoa dirigia) e Defesa da Autuação (Defesa Prévia).',
      },
      {
        heading: '2. Notificação da Penalidade (NP)',
        body: 'Já vem com o valor da multa e o boleto/código de barras. Nessa fase, você pode apresentar Recurso à JARI (1ª instância) até a data limite impressa na folha.',
      },
      {
        heading: '3. Decisão da JARI negando (Indeferimento)',
        body: 'Se você recorreu à JARI e o recurso foi negado, o órgão envia a decisão abrindo prazo para o Recurso em 2ª Instância (CETRAN ou órgão colegiado competente).',
      },
      {
        heading: 'Regra de ouro sobre prazos',
        body: 'Use SEMPRE a data limite impressa na sua notificação. Não confie em contas de cabeça: se a data estiver próxima, organize seus documentos imediatamente.',
      },
    ],
    checklist: [
      'Localizar o título no topo da folha (Autuação, Penalidade ou Decisão)',
      'Anotar a data limite impressa no documento',
      'Conferir quem é o órgão autuador no cabeçalho',
    ],
  },
  {
    id: 'aula-03',
    number: 3,
    title: 'Como fazer sua primeira análise',
    duration: '4 min',
    summary: 'Passo a passo de como preencher a Nova Análise sem pular campos essenciais.',
    sections: [
      {
        heading: 'Tenha a notificação e o CRLV em mãos',
        body: 'Antes de começar, deixe a notificação (papel ou PDF da CDT) e o documento do veículo (CRLV-e) por perto. Você pode tirar foto da notificação dentro do passo 3 para consultar sem sair do aplicativo.',
      },
      {
        heading: 'Para você, outra pessoa ou cliente',
        body: 'Na etapa 1, escolha para quem é o caso. Você pode salvar pessoas e veículos recorrentes no aparelho para não digitar tudo de novo em futuros casos.',
      },
      {
        heading: 'Salvamento automático',
        body: 'A cada etapa, o rascunho é salvo automaticamente no seu celular. Se precisar parar no meio, basta voltar depois pelo card "Continue de onde parou" na tela Início.',
      },
    ],
    checklist: [
      'Separar notificação (frente e verso), CNH e CRLV',
      'Preencher órgão autuador, número do AIT e data limite com atenção',
      'Conferir se a placa e o CPF estão corretos',
    ],
  },
  {
    id: 'aula-04',
    number: 4,
    title: 'Como usar o Scanner de Nulidades',
    duration: '5 min',
    summary: 'Como responder às perguntas do Scanner com honestidade para descobrir fundamentos reais.',
    sections: [
      {
        heading: 'Nunca invente erro ou fato',
        body: 'O Scanner analisa o que realmente está no seu documento e no que aconteceu. Se você não souber alguma resposta (por exemplo, se o radar estava aferido), marque "Não sei / não consta". O app vai orientar a pedir cópia integral ou conferir o documento.',
      },
      {
        heading: 'Entendendo a força dos fundamentos',
        body: 'Os resultados aparecem separados em: Mais Fortes (erros objetivos de prazo, dados ou requisito legal), Possíveis (dependem de foto/prova ou conferência) e Fracos (relato sem documento).',
      },
      {
        heading: 'E se não aparecer nenhum erro forte?',
        body: 'Isso é transparência: nem toda multa tem nulidade evidente. Nesses casos, o app mostra alternativas reais como advertência por escrito (art. 267 do CTB), indicação do real condutor, pedido de cópia integral ou avaliação do pagamento com desconto.',
      },
    ],
    checklist: [
      'Conferir data da infração vs. data de expedição (prazo de 30 dias)',
      'Comparar foto da notificação com seu veículo real',
      'Verificar se todos os campos obrigatórios estão legíveis e coerentes',
    ],
  },
  {
    id: 'aula-05',
    number: 5,
    title: 'Como gerar, revisar e assinar sua defesa',
    duration: '4 min',
    summary: 'Como escolher os fundamentos certos, variar a redação, revisar e assinar corretamente.',
    sections: [
      {
        heading: '1 AIT por documento',
        body: 'Pela Resolução CONTRAN nº 900/2022, cada defesa ou recurso deve tratar de apenas UM Auto de Infração de Trânsito (AIT). Se tiver duas multas, crie dois casos separados.',
      },
      {
        heading: 'Revisão obrigatória antes de baixar',
        body: 'Leia toda a prévia do texto antes de baixar o PDF. Você pode editar qualquer frase livremente e tocar em "Gerar outra versão" para alternar entre as 12 estruturas de redação.',
      },
      {
        heading: 'Como assinar o PDF',
        body: 'A maioria dos órgãos aceita assinatura eletrônica gratuita pelo assinador gov.br (conta Prata ou Ouro) ou impressão + assinatura a caneta + digitalização. A assinatura desenhada no app é opcional e pode não ser aceita em todos os órgãos — confira sempre o canal oficial.',
      },
    ],
    checklist: [
      'Revisar nome, CPF, placa, número do AIT e órgão destinatário',
      'Baixar o PDF A4 e conferir todas as páginas',
      'Assinar pelo gov.br ou à mão conforme exigência do órgão',
    ],
  },
  {
    id: 'aula-06',
    number: 6,
    title: 'Onde protocolar e quais documentos anexar',
    duration: '4 min',
    summary: 'O erro nº 1 de quem perde defesa: enviar para o órgão errado ou esquecer um anexo básico.',
    sections: [
      {
        heading: 'Protocole no ÓRGÃO QUE AUTUOU',
        body: 'Nem toda multa é do DETRAN! Se a multa foi da Prefeitura, PRF, DNIT ou DER, você deve protocolar no site ou atendimento daquele órgão específico.',
      },
      {
        heading: 'Documentos básicos que quase sempre são exigidos',
        body: 'Requerimento assinado, cópia da notificação, cópia da CNH/RG do requerente, cópia do CRLV do veículo e as provas citadas no texto. Se for representante ou empresa (PJ), anexe também procuração ou contrato social.',
      },
      {
        heading: 'Guarde o número do protocolo',
        body: 'Assim que enviar, salve o número, a data e o comprovante na etapa 10 do seu caso. Isso protege você caso o órgão alegue que não recebeu no prazo.',
      },
    ],
    checklist: [
      'Confirmar o órgão autuador no cabeçalho da notificação',
      'Juntar PDF assinado + documentos do checklist',
      'Salvar o número e a foto/PDF do protocolo no app',
    ],
  },
  {
    id: 'aula-07',
    number: 7,
    title: 'Como indicar o real condutor',
    duration: '3 min',
    summary: 'Quando e como transferir os pontos para quem realmente estava dirigindo o veículo.',
    sections: [
      {
        heading: 'Prazo estrito na Notificação da Autuação',
        body: 'A indicação do condutor só pode ser feita dentro da data limite impressa na Notificação da Autuação. Depois que vira penalidade, o prazo administrativo comum encerra.',
      },
      {
        heading: 'Pelo aplicativo CDT (mais rápido)',
        body: 'Se o órgão autuador participar do sistema integrado, o proprietário pode indicar o condutor direto pelo app Carteira Digital de Trânsito (CDT) e o condutor aceita pelo próprio celular.',
      },
      {
        heading: 'Atenção legal',
        body: 'Indique somente quem realmente dirigia. Declarar condutor falso configura crime de falsidade ideológica (art. 299 do Código Penal). Lembre também que transferir pontos NÃO apaga o valor da multa.',
      },
    ],
    checklist: [
      'Verificar se está dentro da data limite da Notificação da Autuação',
      'Checar se a indicação está disponível na CDT/SNE',
      'Se for por formulário, colher assinaturas do proprietário e do condutor + CNHs',
    ],
  },
  {
    id: 'aula-08',
    number: 8,
    title: 'PPD: como proteger sua permissão',
    duration: '4 min',
    summary: 'O que realmente coloca sua CNH provisória em risco e como agir corretamente.',
    sections: [
      {
        heading: 'O que impede a CNH definitiva (art. 148, § 3º, CTB)',
        body: 'Durante os 12 meses de PPD, o motorista não pode cometer infração grave, gravíssima, nem ser reincidente em infração média.',
      },
      {
        heading: 'O que fazer se chegar uma notificação',
        body: '1) Confira quem dirigia: se foi outra pessoa e o veículo está no seu nome, faça a indicação do real condutor no prazo. 2) Se era você, analise a multa no Scanner de Nulidades em busca de erros formais reais. 3) Nunca perca o prazo.',
      },
      {
        heading: 'Quando buscar ajuda profissional',
        body: 'Se a infração for gravíssima, envolver recusa ao bafômetro ou se já houver processo administrativo aberto impedindo a CNH definitiva, procure também um advogado de trânsito.',
      },
    ],
    checklist: [
      'Confirmar a natureza da infração (leve, média, grave ou gravíssima)',
      'Verificar se outra pessoa dirigia para indicação tempestiva',
      'Acompanhar prazos na aba Meus Casos sem deixar vencer',
    ],
  },
  {
    id: 'aula-09',
    number: 9,
    title: 'Se negarem: JARI e segunda instância',
    duration: '4 min',
    summary: 'O que fazer quando a Defesa Prévia ou o Recurso à JARI é indeferido.',
    sections: [
      {
        heading: 'Defesa da Autuação negada → Recurso à JARI',
        body: 'Se a Defesa Prévia for indeferida, o órgão emite a Notificação da Penalidade com novo prazo. Você pode recorrer à JARI (1ª instância) reforçando os argumentos e juntando novas provas.',
      },
      {
        heading: 'JARI negada → Recurso em 2ª Instância (CETRAN)',
        body: 'Você só pode ir para a 2ª instância se tiver recorrido à JARI primeiro. Peça cópia da decisão da JARI: se ela não respondeu aos seus argumentos concretos, aponte essa falha no recurso ao CETRAN.',
      },
      {
        heading: 'Atenção ao desconto do SNE',
        body: 'Lembre-se de que optar pelo desconto de 40% no SNE exige abrir mão de apresentar defesa/recurso. Avalie sempre antes de escolher.',
      },
    ],
    checklist: [
      'Ler o motivo do indeferimento na decisão recebida',
      'Anotar o novo prazo limite impresso na notificação',
      'Duplicar ou atualizar o caso no app para a nova fase',
    ],
  },
  {
    id: 'aula-10',
    number: 10,
    title: 'Como usar os bônus do aplicativo',
    duration: '3 min',
    summary: 'Aproveite o Despachante Digital, Mestre do Trânsito e Economia Blindada dentro do menu Mais.',
    sections: [
      {
        heading: 'Bônus 1 — Despachante Digital',
        body: 'Ferramenta completa para quem organiza casos de terceiros ou clientes: modo cliente, cadastro local, calculadora de preço do serviço, roteiro de atendimento e mensagens prontas para pedir documentos.',
      },
      {
        heading: 'Bônus 2 — Mestre do Trânsito',
        body: 'Guia passo a passo para ativar notificações oficiais na CDT/SNE, configurar Principal Condutor, criar lembretes locais de CNH/licenciamento e usar o checklist antes de viajar.',
      },
      {
        heading: 'Bônus 3 — Economia Blindada',
        body: 'Calendário editável de IPVA, licenciamento e CNH, links oficiais por estado, guia sobre descontos legais e checklist antifraude para nunca cair em boleto falso.',
      },
    ],
    checklist: [
      'Acessar a aba Mais → Bônus',
      'Cadastrar lembretes da sua CNH e licenciamento',
      'Ativar a Carteira Digital de Trânsito (CDT) no celular',
    ],
  },
];
