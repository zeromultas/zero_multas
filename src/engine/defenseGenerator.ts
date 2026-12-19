import type { CasePhase, CaseRecord, FoundationDefinition, MainRequestType, ToneStyle } from '../types';
import { getFoundationById } from '../data/foundations';
import { formatCivilDateBR, formatCivilDateLongBR, getTodayCivil } from '../utils/dates';
import { RELATION_LABELS } from '../utils/defaults';

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function getPetitionTitle(phase: CasePhase): string {
  switch (phase) {
    case 'autuacao':
      return 'DEFESA DA AUTUAÇÃO';
    case 'penalidade':
      return 'RECURSO ADMINISTRATIVO À JARI';
    case 'jari_negada':
      return 'RECURSO ADMINISTRATIVO EM SEGUNDA INSTÂNCIA';
    case 'ppd_suspensao':
      return 'DEFESA / REQUERIMENTO ADMINISTRATIVO (PPD / PROCESSO DE SUSPENSÃO)';
  }
}

function getOrganAddressee(record: CaseRecord): string {
  const organ = record.fine.organName.trim() || 'ÓRGÃO AUTUADOR COMPETENTE';
  const cityUf = [record.fine.organCity.trim(), record.fine.organUf.trim()].filter(Boolean).join('/');
  const suffix = cityUf ? ` — ${cityUf}` : '';

  switch (record.phase) {
    case 'autuacao':
      return `ILUSTRÍSSIMO(A) SENHOR(A) AUTORIDADE DE TRÂNSITO DO(A) ${organ.toUpperCase()}${suffix}`;
    case 'penalidade':
      return `ILUSTRÍSSIMO(A) SENHOR(A) PRESIDENTE DA JUNTA ADMINISTRATIVA DE RECURSOS DE INFRAÇÕES (JARI) DO(A) ${organ.toUpperCase()}${suffix}`;
    case 'jari_negada':
      return `EGRÉGIO CONSELHO ESTADUAL DE TRÂNSITO (CETRAN) / ÓRGÃO JULGADOR DE 2ª INSTÂNCIA — REF. ${organ.toUpperCase()}${suffix}`;
    case 'ppd_suspensao':
      return `ILUSTRÍSSIMO(A) SENHOR(A) AUTORIDADE DE TRÂNSITO RESPONSÁVEL PELO PROCESSO ADMINISTRATIVO — ${organ.toUpperCase()}${suffix}`;
  }
}

const OPENINGS_FORMAL: Array<(title: string, ait: string, plate: string) => string> = [
  (t, ait, p) =>
    `Vem, respeitosamente, à presença de Vossa Senhoria, com fundamento no Código de Trânsito Brasileiro e na Resolução CONTRAN nº 900/2022, apresentar a presente ${t} em face do Auto de Infração de Trânsito nº ${ait}, vinculado ao veículo de placa ${p}, pelos fatos e fundamentos a seguir expostos.`,
  (t, ait, p) =>
    `No exercício regular do direito constitucional ao contraditório e à ampla defesa, apresenta-se tempestivamente ${t} referente ao Auto de Infração de Trânsito (AIT) nº ${ait}, lavrado em desfavor do veículo de placa ${p}, expondo e requerendo o quanto segue.`,
  (t, ait, p) =>
    `Dirige-se à autoridade julgadora competente para, dentro do prazo indicado na notificação, oferecer ${t} relativamente ao Auto de Infração nº ${ait}, concernente ao veículo placa ${p}, pelas razões fáticas e jurídicas adiante detalhadas.`,
  (t, ait, p) =>
    `Com amparo nos arts. 280 a 288 do Código de Trânsito Brasileiro e nas normas regulamentares do CONTRAN, submete-se à apreciação deste órgão a presente ${t} contra a autuação registrada sob o AIT nº ${ait} (veículo placa ${p}), consoante exposição abaixo.`,
  (t, ait, p) =>
    `Por meio deste requerimento administrativo, apresenta-se ${t} visando à revisão formal e material do Auto de Infração de Trânsito nº ${ait}, atribuído ao veículo de placa ${p}, conforme os elementos objetivos descritos a seguir.`,
  (t, ait, p) =>
    `Comparece perante este órgão de trânsito para protocolar, em caráter tempestivo, ${t} impugnando o Auto de Infração nº ${ait} (placa ${p}), requerendo a análise detida dos documentos anexos e das razões adiante articuladas.`,
  (t, ait, p) =>
    `Inconformado(a) com a autuação identificada pelo AIT nº ${ait}, relativa ao veículo de placa ${p}, vem apresentar ${t}, demonstrando os pontos objetivos que justificam a revisão do ato administrativo.`,
  (t, ait, p) =>
    `Valendo-se da via administrativa assegurada pelo Código de Trânsito Brasileiro, formaliza-se a presente ${t} no tocante ao Auto de Infração de Trânsito nº ${ait} (veículo placa ${p}), cujas razões passam a ser expostas.`,
  (t, ait, p) =>
    `Apresenta-se à apreciação da autoridade competente a presente ${t}, tendo por objeto exclusivamente o Auto de Infração de Trânsito nº ${ait}, referente ao veículo placa ${p}, em estrita observância à Resolução CONTRAN nº 900/2022.`,
  (t, ait, p) =>
    `Tendo tomado ciência da notificação relativa ao Auto de Infração nº ${ait}, vinculada ao veículo placa ${p}, vem oferecer ${t} para que sejam verificadas as inconsistências e circunstâncias documentadas neste expediente.`,
  (t, ait, p) =>
    `Em atenção à notificação recebida e dentro do prazo nela fixado, protocola-se ${t} em referência ao AIT nº ${ait} (placa ${p}), pleiteando o exame individualizado dos fatos e provas ora trazidos.`,
  (t, ait, p) =>
    `Submete-se ao crivo administrativo competente a presente ${t} atinente ao Auto de Infração de Trânsito nº ${ait}, veículo de placa ${p}, com base nos elementos verdadeiros e verificáveis adiante indicados.`,
];

const OPENINGS_DIRECT: Array<(title: string, ait: string, plate: string) => string> = [
  (t, ait, p) =>
    `Apresento esta ${t} referente ao Auto de Infração nº ${ait}, do veículo placa ${p}, dentro do prazo indicado na notificação, solicitando a análise dos pontos objetivos abaixo.`,
  (t, ait, p) =>
    `Venho, por meio deste requerimento, protocolar ${t} contra a autuação nº ${ait} (veículo placa ${p}), conforme os fatos verdadeiros e documentos anexos.`,
  (t, ait, p) =>
    `Solicito a revisão administrativa do Auto de Infração de Trânsito nº ${ait}, vinculado ao veículo de placa ${p}, por meio desta ${t}, pelos motivos objetivos apresentados a seguir.`,
  (t, ait, p) =>
    `Dentro do prazo informado na notificação, apresento ${t} sobre o AIT nº ${ait} (placa ${p}), pedindo a conferência dos dados e dos documentos anexados.`,
  (t, ait, p) =>
    `Com base no Código de Trânsito Brasileiro e na Resolução CONTRAN nº 900/2022, apresento ${t} relativa apenas ao Auto de Infração nº ${ait}, veículo placa ${p}.`,
  (t, ait, p) =>
    `Encaminho a presente ${t} para contestar o Auto de Infração nº ${ait} (placa ${p}), destacando de forma clara e objetiva as inconsistências verificadas.`,
  (t, ait, p) =>
    `Por este documento, registro tempestivamente ${t} referente ao AIT nº ${ait}, veículo placa ${p}, requerendo a verificação detalhada do caso concreto.`,
  (t, ait, p) =>
    `Após conferir a notificação do Auto de Infração nº ${ait} (placa ${p}), apresento esta ${t} com os fatos confirmados e os documentos de apoio em anexo.`,
  (t, ait, p) =>
    `Apresento ${t} quanto ao Auto de Infração de Trânsito nº ${ait} (placa ${p}), solicitando que a autoridade de trânsito analise os pontos listados abaixo antes de manter qualquer penalidade.`,
  (t, ait, p) =>
    `Formalizo neste ato ${t} em face do AIT nº ${ait}, veículo de placa ${p}, indicando de maneira objetiva as razões que fundamentam o pedido de revisão.`,
  (t, ait, p) =>
    `Trata-se de ${t} exclusiva para o Auto de Infração nº ${ait} (veículo placa ${p}), apresentada no prazo da notificação para exame dos argumentos e comprovantes anexos.`,
  (t, ait, p) =>
    `Requeiro a análise desta ${t} referente ao Auto de Infração nº ${ait}, placa ${p}, com base nos dados reais do documento e nas provas encaminhadas.`,
];

const SECTION_TITLE_SETS = [
  {
    qual: '1. QUALIFICAÇÃO DO REQUERENTE',
    veh: '2. IDENTIFICAÇÃO DO VEÍCULO E DO AUTO DE INFRAÇÃO',
    facts: '3. SÍNTESE DOS FATOS CONFIRMADOS',
    foundations: '4. FUNDAMENTOS DA IMPUGNAÇÃO',
    proofs: '5. DOCUMENTOS E PROVAS ANEXADOS',
    requests: '6. DOS PEDIDOS',
  },
  {
    qual: 'I — DADOS DO REQUERENTE',
    veh: 'II — DADOS DO VEÍCULO E DA AUTUAÇÃO',
    facts: 'III — RESUMO DOS FATOS',
    foundations: 'IV — RAZÕES E FUNDAMENTOS',
    proofs: 'V — RELAÇÃO DE DOCUMENTOS ANEXOS',
    requests: 'VI — REQUERIMENTO FINAL',
  },
  {
    qual: '1. IDENTIFICAÇÃO DO REQUERENTE',
    veh: '2. REFERÊNCIA DO VEÍCULO E DO AIT',
    facts: '3. CONTEXTO FÁTICO',
    foundations: '4. PONTOS OBJETIVOS E BASE LEGAL',
    proofs: '5. PROVAS E ANEXOS',
    requests: '6. PEDIDOS',
  },
  {
    qual: 'I. QUALIFICAÇÃO',
    veh: 'II. OBJETO (AUTO DE INFRAÇÃO ÚNICO)',
    facts: 'III. EXPOSIÇÃO DOS FATOS',
    foundations: 'IV. FUNDAMENTAÇÃO ADMINISTRATIVA E LEGAL',
    proofs: 'V. DOCUMENTAÇÃO COMPROBATÓRIA',
    requests: 'VI. CONCLUSÃO E PEDIDOS',
  },
];

const REQUEST_PHRASINGS: Record<MainRequestType, string[]> = {
  arquivamento_auto: [
    'O recebimento e o deferimento da presente defesa, com o consequente arquivamento e cancelamento do Auto de Infração de Trânsito em referência, julgando-o insubsistente nos termos do art. 281, parágrafo único, do CTB;',
    'Que seja acolhida a presente impugnação para determinar o arquivamento do Auto de Infração nº {AIT}, sem a imposição de penalidade pecuniária ou pontuação;',
    'O reconhecimento das inconsistências apontadas e o arquivamento definitivo do Auto de Infração de Trânsito identificado acima;',
  ],
  cancelamento_penalidade: [
    'O provimento do presente recurso para cancelar a penalidade de multa aplicada e excluir integralmente a pontuação correspondente vinculada ao AIT nº {AIT};',
    'O deferimento deste recurso administrativo, determinando o cancelamento da penalidade imposta e a baixa dos pontos e encargos decorrentes do Auto de Infração nº {AIT};',
    'A reforma da decisão/penalidade com o cancelamento integral da multa e dos pontos atribuídos em razão do AIT nº {AIT};',
  ],
  reconhecimento_nulidade: [
    'O reconhecimento da nulidade/irregularidade apontada no procedimento administrativo referente ao AIT nº {AIT}, com o arquivamento do auto e afastamento de seus efeitos sobre o prontuário do requerente;',
    'Que seja reconhecida a irregularidade formal/processual demonstrada, declarando-se insubsistente o AIT nº {AIT} e preservando-se o prontuário da CNH/PPD;',
    'O acolhimento das razões expostas para anular o ato impugnado referente ao AIT nº {AIT}, com a devida regularização cadastral;',
  ],
  advertencia_escrito: [
    'A conversão da penalidade em advertência por escrito, nos termos do art. 267 do CTB, por se tratar de infração de natureza leve ou média sem registro de outra infração nos últimos 12 meses, ou, subsidiariamente, o arquivamento do auto pelas demais razões expostas;',
    'Que seja aplicada a penalidade de advertência por escrito prevista no art. 267 do CTB, dispensando-se a multa pecuniária, sem prejuízo do exame das inconsistências formais indicadas;',
    'O deferimento da conversão em advertência por escrito (art. 267 do CTB), mediante conferência do prontuário dos últimos 12 meses, bem como a apreciação dos demais fundamentos;',
  ],
  outro: [
    'A análise fundamentada de todos os pontos e documentos apresentados, com o consequente arquivamento/cancelamento do Auto de Infração nº {AIT} ou a adoção da medida legal cabível;',
    'O deferimento do requerimento administrativo referente ao AIT nº {AIT}, com decisão expressamente motivada sobre cada argumento e prova juntada;',
    'O acolhimento do pedido formulado e a revisão integral da autuação nº {AIT}, nos termos da legislação de trânsito vigente;',
  ],
};

const CLOSINGS = [
  'Nestes termos, pede deferimento.',
  'Termos em que pede e aguarda deferimento.',
  'Diante do exposto, requer análise fundamentada e deferimento.',
  'Pede deferimento e decisão motivada.',
];

function buildFactsText(record: CaseRecord, variantIdx: number): string {
  const { fine, vehicleSnapshot, scanner } = record;
  const dateStr = fine.infractionDate ? formatCivilDateBR(fine.infractionDate) : 'data não informada na notificação';
  const timeStr = fine.infractionTime || 'horário não informado';
  const locStr = [fine.location, fine.infractionCity, fine.infractionUf].filter(Boolean).join(', ') || 'local não especificado';
  const descStr = fine.description || 'infração descrita na notificação';
  const aitStr = fine.aitNumber || 'não informado';

  const lines: string[] = [];

  if (variantIdx % 2 === 0) {
    lines.push(
      `O requerente recebeu notificação relativa ao Auto de Infração de Trânsito nº ${aitStr}, apontando a suposta infração "${descStr}"${fine.infractionCode ? ` (código ${fine.infractionCode})` : ''}, atribuída ao veículo ${vehicleSnapshot.brandModel || 'identificado abaixo'}, placa ${vehicleSnapshot.plate || 'não informada'}, em ${dateStr}, às ${timeStr}, no local: ${locStr}.`
    );
  } else {
    lines.push(
      `Trata-se de autuação identificada pelo AIT nº ${aitStr}, lavrada em ${dateStr} (${timeStr}), referente ao veículo placa ${vehicleSnapshot.plate || 'não informada'}, tendo como local indicado "${locStr}" e descrição "${descStr}"${fine.infractionCode ? ` (código ${fine.infractionCode})` : ''}.`
    );
  }

  if (fine.expeditionDate) {
    lines.push(`Consta na notificação data de expedição em ${formatCivilDateBR(fine.expeditionDate)}.`);
  }
  if (fine.deadlineDate) {
    lines.push(`A data limite impressa para apresentação de defesa/recurso é ${formatCivilDateBR(fine.deadlineDate)}, sendo este requerimento apresentado com observância ao prazo.`);
  }
  if (fine.category === 'velocidade' && (fine.measuredSpeed || fine.consideredSpeed || fine.speedLimit)) {
    const parts = [
      fine.speedLimit ? `limite da via informado: ${fine.speedLimit} km/h` : null,
      fine.measuredSpeed ? `velocidade medida: ${fine.measuredSpeed} km/h` : null,
      fine.consideredSpeed ? `velocidade considerada: ${fine.consideredSpeed} km/h` : null,
    ].filter(Boolean);
    if (parts.length > 0) {
      lines.push(`Dados de velocidade constantes do documento: ${parts.join('; ')}.`);
    }
  }
  if (scanner.additionalFacts.trim()) {
    lines.push(`Esclarecimentos fáticos adicionais informados pelo requerente: ${scanner.additionalFacts.trim()}`);
  }
  if (fine.userNotes.trim()) {
    lines.push(`Observações complementares sobre o caso: ${fine.userNotes.trim()}`);
  }
  if (scanner.proofDescription.trim()) {
    lines.push(`Elementos comprobatórios disponíveis: ${scanner.proofDescription.trim()}`);
  }

  return lines.join('\n\n');
}

function reorderFoundations(foundations: FoundationDefinition[], seed: number): FoundationDefinition[] {
  if (foundations.length <= 2) return foundations;
  // Keep first strong foundation first or rotate deterministically among equal priority
  const copy = [...foundations];
  const shift = seed % copy.length;
  return [...copy.slice(shift), ...copy.slice(0, shift)];
}

export interface GeneratedDefenseOutput {
  title: string;
  variationIndex: number;
  text: string;
}

export function generateDefenseText(
  record: CaseRecord,
  version: number,
  explicitVariationIndex?: number
): GeneratedDefenseOutput {
  const aitClean = record.fine.aitNumber.trim() || 'SEM-AIT';
  const seed = hashSeed(`${aitClean}::v${version}::${record.phase}`);
  const variationIndex =
    typeof explicitVariationIndex === 'number' ? explicitVariationIndex % 12 : seed % 12;

  const tone: ToneStyle = record.tone || 'formal';
  const title = getPetitionTitle(record.phase);
  const addressee = getOrganAddressee(record);
  const sections = SECTION_TITLE_SETS[variationIndex % SECTION_TITLE_SETS.length];
  const plateDisplay = record.vehicleSnapshot.plate || '[PLACA NÃO INFORMADA]';

  const openingList = tone === 'formal' ? OPENINGS_FORMAL : OPENINGS_DIRECT;
  const opening = openingList[variationIndex % openingList.length](title, aitClean, plateDisplay);

  const p = record.personSnapshot;
  const v = record.vehicleSnapshot;
  const f = record.fine;

  const qualLines = [
    `Nome/Razão Social: ${p.name || '[PREENCHER NOME COMPLETO]'}`,
    `CPF/CNPJ: ${p.cpfCnpj || '[PREENCHER CPF/CNPJ]'}${p.rg ? ` | RG/Doc.: ${p.rg}` : ''}${p.cnh ? ` | CNH nº: ${p.cnh}` : ''}`,
    `Condição/Relação com o veículo: ${RELATION_LABELS[p.defaultRelation]}`,
    `Endereço: ${p.address || '[PREENCHER ENDEREÇO]'}${p.city || p.uf ? ` — ${[p.city, p.uf].filter(Boolean).join('/')}` : ''}${p.cep ? ` — CEP: ${p.cep}` : ''}`,
    `Contato: ${[p.phone ? `Tel.: ${p.phone}` : null, p.email ? `E-mail: ${p.email}` : null].filter(Boolean).join(' | ') || '[PREENCHER CONTATO]'}`,
  ];

  if (!v.ownerIsRequester && (v.ownerName || v.ownerCpfCnpj)) {
    qualLines.push(
      `Proprietário do veículo: ${v.ownerName || 'Não informado'} (${v.ownerCpfCnpj || 'CPF/CNPJ não informado'})`
    );
  }

  const vehLines = [
    `Auto de Infração de Trânsito (AIT) nº: ${aitClean} (requerimento exclusivo para este AIT)`,
    `Órgão Autuador: ${f.organName || '[PREENCHER ÓRGÃO]'} (${f.organType})${f.organCity || f.organUf ? ` — ${[f.organCity, f.organUf].filter(Boolean).join('/')}` : ''}`,
    `Veículo: ${v.brandModel || '[MARCA/MODELO]'} | Placa: ${plateDisplay}${v.color ? ` | Cor: ${v.color}` : ''}${v.year ? ` | Ano: ${v.year}` : ''}${v.renavam ? ` | Renavam: ${v.renavam}` : ''}`,
    `Infração: ${f.infractionCode ? `Código ${f.infractionCode} — ` : ''}${f.description || '[DESCRIÇÃO DA INFRAÇÃO]'}${f.article ? ` (${f.article})` : ''}`,
    `Data e Hora: ${formatCivilDateBR(f.infractionDate)}${f.infractionTime ? ` às ${f.infractionTime}` : ''} | Local: ${[f.location, f.infractionCity, f.infractionUf].filter(Boolean).join(', ') || '[LOCAL]'}`,
  ];

  const selectedDefs = record.selectedFoundationIds
    .map((id) => getFoundationById(id))
    .filter((d): d is FoundationDefinition => Boolean(d));

  const orderedDefs = reorderFoundations(selectedDefs, seed + variationIndex);

  const factsText = buildFactsText(record, variationIndex);

  // Optional summary if 3+ foundations and even variation
  const includeSummary = orderedDefs.length >= 3 && variationIndex % 2 === 0;
  const summaryBlock = includeSummary
    ? `Síntese dos pontos abordados neste requerimento:\n${orderedDefs
        .map((d, idx) => `  • ${idx + 1}. ${d.title}`)
        .join('\n')}\n\n`
    : '';

  const foundationsBlock =
    orderedDefs.length > 0
      ? orderedDefs
          .map((def, idx) => {
            const body = tone === 'formal' ? def.legalTextFormal : def.legalTextDirect;
            const legalPrefix =
              variationIndex % 3 === 0
                ? `Referência normativa: ${def.legalBasis}.`
                : variationIndex % 3 === 1
                  ? `Base legal aplicável: ${def.legalBasis}.`
                  : `Enquadramento normativo: ${def.legalBasis}.`;
            return `${idx + 1}. ${def.title.toUpperCase()}\n\n${body}\n${legalPrefix}`;
          })
          .join('\n\n')
      : 'Requer-se a revisão administrativa integral do Auto de Infração de Trânsito acima identificado, com conferência de todos os requisitos obrigatórios do art. 280 do CTB, das imagens/registros originais (se houver) e dos fatos verdadeiros narrados neste requerimento.';

  // Proofs list
  const proofsList: string[] = [...record.selectedProofs];
  if (record.customProofs.trim()) {
    record.customProofs
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .forEach((item) => proofsList.push(item));
  }
  const proofsBlock =
    proofsList.length > 0
      ? proofsList.map((item, i) => `${i + 1}. ${item};`).join('\n')
      : '1. Cópia da notificação recebida;\n2. Cópia de documento de identificação/CNH do requerente;\n3. Cópia do CRLV-e do veículo.';

  // Requests
  const reqTemplates = REQUEST_PHRASINGS[record.mainRequest] || REQUEST_PHRASINGS.arquivamento_auto;
  const primaryReq = reqTemplates[variationIndex % reqTemplates.length].replace(/\{AIT\}/g, aitClean);
  const requestsBlock = [
    `a) ${primaryReq}`,
    'b) Que todas as alegações e documentos anexos sejam apreciados de forma individualizada e fundamentada, conforme a Resolução CONTRAN nº 900/2022;',
    'c) Subsidiariamente, que seja disponibilizada cópia integral do Auto de Infração de Trânsito e dos registros técnicos pertinentes, assegurando-se o pleno exercício da ampla defesa.',
  ].join('\n\n');

  const closing = CLOSINGS[variationIndex % CLOSINGS.length];
  const cityForDate = p.city || f.infractionCity || f.organCity || '[CIDADE]';
  const ufForDate = p.uf || f.infractionUf || f.organUf || '';
  const cityLine = `${cityForDate}${ufForDate ? `/${ufForDate}` : ''}, ${formatCivilDateLongBR(getTodayCivil())}.`;
  const signerName = p.name || '[NOME COMPLETO DO REQUERENTE]';
  const signerDoc = p.cpfCnpj ? `CPF/CNPJ: ${p.cpfCnpj}` : '';

  const fullText = [
    addressee,
    '',
    title,
    '',
    opening,
    '',
    sections.qual,
    qualLines.join('\n'),
    '',
    sections.veh,
    vehLines.join('\n'),
    '',
    sections.facts,
    factsText,
    '',
    sections.foundations,
    `${summaryBlock}${foundationsBlock}`,
    '',
    sections.proofs,
    proofsBlock,
    '',
    sections.requests,
    requestsBlock,
    '',
    closing,
    '',
    cityLine,
    '',
    '__________________________________________________',
    signerName,
    signerDoc,
  ]
    .filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''))
    .join('\n');

  return {
    title,
    variationIndex,
    text: fullText,
  };
}
