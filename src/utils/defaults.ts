import type {
  AppSettings,
  CasePhase,
  CaseRecord,
  ClientMode,
  FineData,
  Person,
  ScannerAnswers,
  Vehicle,
} from '../types';
import { generateId } from './validators';

export const SUPPORT_EMAIL = 'app-suporteonline@hotmail.com';

export function createSupportMailto(subject?: string, body?: string): string {
  const s = encodeURIComponent(subject || 'Suporte — Protocolo Zero Multas');
  const b = encodeURIComponent(
    body ||
      'Olá equipe de suporte do Protocolo Zero Multas,\n\nPreciso de ajuda com:\n\n(Descreva aqui sua dúvida. Não é necessário enviar CPF ou fotos de documentos no primeiro contato.)'
  );
  return `mailto:${SUPPORT_EMAIL}?subject=${s}&body=${b}`;
}

export function createDefaultSettings(): AppSettings {
  return {
    id: 'default',
    supportEmail: SUPPORT_EMAIL,
    onboardingSeen: false,
    preferredNavApp: 'waze',
    economyItems: [],
    customOrganLinks: [],
  };
}

export function createEmptyPersonSnapshot(): Omit<Person, 'id' | 'createdAt' | 'updatedAt'> {
  return {
    name: '',
    cpfCnpj: '',
    rg: '',
    cnh: '',
    birthDate: '',
    address: '',
    cep: '',
    city: '',
    uf: '',
    phone: '',
    email: '',
    defaultRelation: 'proprietario_e_condutor',
    isClient: false,
  };
}

export function createEmptyVehicleSnapshot(): Omit<Vehicle, 'id' | 'createdAt' | 'updatedAt'> {
  return {
    plate: '',
    brandModel: '',
    color: '',
    year: '',
    renavam: '',
    ownerIsRequester: true,
    ownerName: '',
    ownerCpfCnpj: '',
    ownerType: 'pf',
    principalDriverRegistered: 'nao_sei',
  };
}

export function createEmptyFineData(): FineData {
  return {
    organName: '',
    organType: 'DETRAN',
    organUf: '',
    organCity: '',
    aitNumber: '',
    infractionCode: '',
    article: '',
    description: '',
    category: 'geral',
    infractionDate: '',
    infractionTime: '',
    location: '',
    infractionCity: '',
    infractionUf: '',
    amount: '',
    points: '',
    nature: 'nao_sei',
    expeditionDate: '',
    receivedDate: '',
    deadlineDate: '',
    agentIdentified: 'nao_sei',
    agentNameOrId: '',
    equipmentIdentified: 'nao_sei',
    equipmentInfo: '',
    hasPhoto: 'nao_sei',
    measuredSpeed: '',
    consideredSpeed: '',
    speedLimit: '',
    userNotes: '',
  };
}

export function createEmptyScannerAnswers(): ScannerAnswers {
  return {
    dataCorrect: '',
    blankOrContradictoryFields: '',
    descriptionClear: '',
    organAgentIdentified: '',
    expeditedWithinDeadline: '',
    receivedCorrectAddress: '',
    wasDriving: '',
    otherPersonDriving: '',
    suspectedClonedPlate: '',
    hasProof: '',
    proofDescription: '',
    emergencyOrHiddenSign: '',
    duplicateFine: '',
    speedLimitInformed: '',
    speedsInformed: '',
    equipmentProperlyIdentified: '',
    exactLocationDirection: '',
    photoMatchesVehicle: '',
    speedSignVisible: '',
    photoDataDivergence: '',
    signExistedVisible: '',
    roadworkOrAgentDirecting: '',
    locationMatchesReal: '',
    photoShowsFullSituation: '',
    boardingOrAuthorized: '',
    driverIdentifiedAtSpot: '',
    descriptionSpecificOrGeneric: '',
    onlyAgentReport: '',
    documentValidAtDate: '',
    paymentAlreadyMade: '',
    defectFixedWithReceipt: '',
    wrongPersonAttributed: '',
    isPPD: '',
    ppdRecidivismMedium: '',
    suspensionProcessExists: '',
    additionalFacts: '',
  };
}

export function createNewCase(
  clientMode: ClientMode = 'self',
  initialPhase: CasePhase = 'autuacao'
): CaseRecord {
  const now = new Date().toISOString();
  return {
    id: generateId('case'),
    clientMode,
    currentStep: 1,
    status: 'rascunho',
    phase: initialPhase,
    personSnapshot: {
      ...createEmptyPersonSnapshot(),
      isClient: clientMode === 'client',
    },
    savePersonToProfile: false,
    vehicleSnapshot: createEmptyVehicleSnapshot(),
    saveVehicleToProfile: false,
    fine: createEmptyFineData(),
    scanner: createEmptyScannerAnswers(),
    selectedFoundationIds: [],
    selectedProofs: [],
    customProofs: '',
    mainRequest: initialPhase === 'autuacao' ? 'arquivamento_auto' : 'cancelamento_penalidade',
    tone: 'formal',
    protocol: {
      protocolNumber: '',
      protocolDate: '',
      channelUsed: '',
      notes: '',
    },
    createdAt: now,
    updatedAt: now,
  };
}

export const PHASE_LABELS: Record<CasePhase, string> = {
  autuacao: 'Defesa da Autuação',
  penalidade: 'Recurso à JARI (1ª Instância)',
  jari_negada: 'Recurso em 2ª Instância (CETRAN/CONTRAN)',
  ppd_suspensao: 'PPD / Processo de Suspensão ou Cassação',
};

export const STATUS_LABELS: Record<CaseRecord['status'], string> = {
  rascunho: 'Rascunho',
  aguardando_protocolo: 'Aguardando protocolo',
  protocolado: 'Protocolado',
  aguardando_decisao: 'Aguardando decisão',
  deferido: 'Deferido',
  indeferido: 'Indeferido',
  encerrado: 'Encerrado',
};

export const RELATION_LABELS: Record<Person['defaultRelation'], string> = {
  proprietario: 'Proprietário do veículo',
  condutor_identificado: 'Condutor identificado',
  principal_condutor: 'Principal condutor',
  proprietario_e_condutor: 'Proprietário e condutor',
  representante: 'Representante / Procurador',
  outro: 'Outro',
};
