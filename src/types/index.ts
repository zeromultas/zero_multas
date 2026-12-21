export type ClientMode = 'self' | 'other' | 'client';

export type PersonRelation =
  | 'proprietario'
  | 'condutor_identificado'
  | 'principal_condutor'
  | 'proprietario_e_condutor'
  | 'representante'
  | 'outro';

export type CasePhase =
  | 'autuacao'
  | 'penalidade'
  | 'jari_negada'
  | 'ppd_suspensao';

export type OrganType =
  | 'DETRAN'
  | 'PREFEITURA'
  | 'DER'
  | 'PRF'
  | 'DNIT'
  | 'OUTRO';

export type InfractionNature =
  | 'leve'
  | 'media'
  | 'grave'
  | 'gravissima'
  | 'nao_sei';

export type InfractionCategory =
  | 'velocidade'
  | 'sinalizacao'
  | 'conduta'
  | 'documento'
  | 'ppd_suspensao'
  | 'geral';

export type CaseStatus =
  | 'rascunho'
  | 'aguardando_protocolo'
  | 'protocolado'
  | 'aguardando_decisao'
  | 'deferido'
  | 'indeferido'
  | 'encerrado';

export type FoundationStrength = 'forte' | 'possivel' | 'fraco';

export type MainRequestType =
  | 'arquivamento_auto'
  | 'cancelamento_penalidade'
  | 'reconhecimento_nulidade'
  | 'advertencia_escrito'
  | 'outro';

export type ToneStyle = 'direta' | 'formal';

export interface Person {
  id: string;
  name: string;
  cpfCnpj: string;
  rg: string;
  cnh: string;
  birthDate: string;
  address: string;
  cep: string;
  city: string;
  uf: string;
  phone: string;
  email: string;
  defaultRelation: PersonRelation;
  isClient?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Vehicle {
  id: string;
  plate: string;
  brandModel: string;
  color: string;
  year: string;
  renavam: string;
  ownerIsRequester: boolean;
  ownerName: string;
  ownerCpfCnpj: string;
  ownerType: 'pf' | 'pj';
  principalDriverRegistered: 'sim' | 'nao' | 'nao_sei';
  createdAt: string;
  updatedAt: string;
}

export interface FineData {
  organName: string;
  organType: OrganType;
  organUf: string;
  organCity: string;
  aitNumber: string;
  infractionCode: string;
  article: string;
  description: string;
  category: InfractionCategory;
  infractionDate: string; // YYYY-MM-DD
  infractionTime: string; // HH:mm
  location: string;
  infractionCity: string;
  infractionUf: string;
  amount: string;
  points: string;
  nature: InfractionNature;
  expeditionDate: string; // YYYY-MM-DD
  receivedDate: string; // YYYY-MM-DD
  deadlineDate: string; // YYYY-MM-DD (most important)
  agentIdentified: 'sim' | 'nao' | 'nao_sei';
  agentNameOrId: string;
  equipmentIdentified: 'sim' | 'nao' | 'nao_sei';
  equipmentInfo: string;
  hasPhoto: 'sim' | 'nao' | 'nao_sei';
  measuredSpeed: string;
  consideredSpeed: string;
  speedLimit: string;
  userNotes: string;
}

export type TriAnswer = 'sim' | 'nao' | 'nao_sei' | '';

export interface ScannerAnswers {
  // General
  dataCorrect: TriAnswer;
  blankOrContradictoryFields: TriAnswer;
  descriptionClear: TriAnswer;
  organAgentIdentified: TriAnswer;
  expeditedWithinDeadline: TriAnswer;
  receivedCorrectAddress: TriAnswer;
  wasDriving: TriAnswer;
  otherPersonDriving: TriAnswer;
  suspectedClonedPlate: TriAnswer;
  hasProof: TriAnswer;
  proofDescription: string;
  emergencyOrHiddenSign: TriAnswer;
  duplicateFine: TriAnswer;
  // Speed / radar
  speedLimitInformed: TriAnswer;
  speedsInformed: TriAnswer;
  equipmentProperlyIdentified: TriAnswer;
  exactLocationDirection: TriAnswer;
  photoMatchesVehicle: TriAnswer;
  speedSignVisible: TriAnswer;
  photoDataDivergence: TriAnswer;
  // Sign / red light / parking
  signExistedVisible: TriAnswer;
  roadworkOrAgentDirecting: TriAnswer;
  locationMatchesReal: TriAnswer;
  photoShowsFullSituation: TriAnswer;
  boardingOrAuthorized: TriAnswer;
  // Cellphone / seatbelt / helmet / conduct
  driverIdentifiedAtSpot: TriAnswer;
  descriptionSpecificOrGeneric: 'especifica' | 'generica' | 'nao_sei' | '';
  onlyAgentReport: TriAnswer;
  // Document / licensing / equipment
  documentValidAtDate: TriAnswer;
  paymentAlreadyMade: TriAnswer;
  defectFixedWithReceipt: TriAnswer;
  wrongPersonAttributed: TriAnswer;
  // PPD & suspension
  isPPD: TriAnswer;
  ppdRecidivismMedium: TriAnswer;
  suspensionProcessExists: TriAnswer;
  // Extra user facts
  additionalFacts: string;
}

export interface FoundationDefinition {
  id: string;
  title: string;
  shortDescription: string;
  phases: CasePhase[];
  categories: InfractionCategory[];
  strength: FoundationStrength;
  recommendedProofs: string[];
  legalBasis: string;
  riskAlert: string;
  legalTextFormal: string;
  legalTextDirect: string;
}

export interface FoundationMatch {
  foundation: FoundationDefinition;
  reason: string;
}

export interface AnalysisResult {
  recommendedPath: string;
  recommendedPathTitle: string;
  recommendedRequest: MainRequestType;
  strong: FoundationMatch[];
  possible: FoundationMatch[];
  weak: FoundationMatch[];
  missingProofs: string[];
  risks: string[];
  nextStep: string;
  noStrongFound: boolean;
}

export interface ProtocolInfo {
  protocolNumber: string;
  protocolDate: string; // YYYY-MM-DD
  channelUsed: string;
  notes: string;
}

export interface CaseRecord {
  id: string;
  clientMode: ClientMode;
  currentStep: number; // 1..10
  status: CaseStatus;
  phase: CasePhase;
  personId?: string;
  personSnapshot: Omit<Person, 'id' | 'createdAt' | 'updatedAt'>;
  savePersonToProfile: boolean;
  vehicleId?: string;
  vehicleSnapshot: Omit<Vehicle, 'id' | 'createdAt' | 'updatedAt'>;
  saveVehicleToProfile: boolean;
  fine: FineData;
  scanner: ScannerAnswers;
  selectedFoundationIds: string[];
  selectedProofs: string[];
  customProofs: string;
  mainRequest: MainRequestType;
  tone: ToneStyle;
  protocol: ProtocolInfo;
  lastDocumentGeneratedAt?: string;
  dataEditedAfterDocument?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GeneratedDocument {
  id: string;
  caseId: string;
  version: number;
  variationIndex: number; // 0..11+
  tone: ToneStyle;
  title: string;
  text: string;
  signatureDataUrl?: string;
  createdAt: string;
}

export interface AttachmentRecord {
  id: string;
  caseId: string;
  kind: 'notificacao_frente' | 'notificacao_verso' | 'comprovante_protocolo' | 'prova';
  name: string;
  mimeType: string;
  dataUrl: string;
  createdAt: string;
}

export interface ReminderRecord {
  id: string;
  caseId?: string;
  type: 'prazo_multa' | 'cnh' | 'licenciamento' | 'ipva' | 'outro';
  title: string;
  date: string; // YYYY-MM-DD
  notes?: string;
  completed: boolean;
  createdAt: string;
}

export interface EconomyItem {
  id: string;
  type: 'ipva' | 'licenciamento' | 'cnh';
  label: string;
  uf: string;
  plateOrDoc: string;
  dueDate: string;
  estimatedAmount: string;
  paid: boolean;
}

export interface AppSettings {
  id: string; // 'default'
  supportEmail: string;
  onboardingSeen: boolean;
  lastBackupAt?: string;
  preferredNavApp: 'waze' | 'google_maps' | 'apple_maps';
  economyItems: EconomyItem[];
  customOrganLinks: Array<{
    id: string;
    name: string;
    uf: string;
    organType: OrganType;
    url: string;
  }>;
  ipvaUnlocked?: boolean;
  ipvaSelectedUf?: string;
  ipvaCompletedLessons?: string[];
  ipvaAnnualChecklist?: string[];
  financingCompletedLessons?: string[];
  financingMonthlyChecklist?: string[];
  financingPlan?: {
    installmentAmount: string;
    remainingMonths: number;
    extraMonthly: string;
    monthlyRatePct: string;
    monthsCut: number;
    estimatedSavings: number;
    monthsCompleted: number;
    savedAt: string;
  };
}

export type AppTab = 'inicio' | 'nova_analise' | 'meus_casos' | 'aprenda' | 'mais';

export type ActiveScreen =
  | { kind: 'tab'; tab: AppTab }
  | { kind: 'case_detail'; caseId: string }
  | { kind: 'onde_protocolar'; caseId?: string }
  | { kind: 'indicar_condutor' }
  | { kind: 'ppd' }
  | { kind: 'blindagem_pontos' }
  | { kind: 'ipva_menor' }
  | { kind: 'financiamento' }
  | { kind: 'lesson_detail'; lessonId: string }
  | { kind: 'pessoas_veiculos' }
  | { kind: 'bonus_hub' }
  | { kind: 'bonus_despachante' }
  | { kind: 'bonus_mestre' }
  | { kind: 'bonus_economia' }
  | { kind: 'backup' }
  | { kind: 'privacidade' }
  | { kind: 'suporte' }
  | { kind: 'termos' }
  | { kind: 'sobre' };
