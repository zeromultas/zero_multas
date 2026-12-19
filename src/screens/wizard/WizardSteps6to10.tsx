import React, { useEffect, useState } from 'react';
import {
  ScanSearch,
  ShieldCheck,
  AlertTriangle,
  HelpCircle,
  CheckCircle2,
  RefreshCw,
  Download,
  Share2,
  Copy,
  Check,
  FileText,
  Send,
  Upload,
  Trash2,
  PenTool,
  Save,
} from 'lucide-react';
import type {
  AnalysisResult,
  AttachmentRecord,
  CaseRecord,
  GeneratedDocument,
  MainRequestType,
  ScannerAnswers,
  ToneStyle,
  TriAnswer,
} from '../../types';
import { DeadlineBadge, ExternalOfficialLink } from '../../components/BrandLogo';
import { SignaturePad } from '../../components/SignaturePad';
import { formatCivilDateBR, getDeadlineInfo, getTodayCivil } from '../../utils/dates';
import { PHASE_LABELS } from '../../utils/defaults';
import { getAllAvailableFoundationsForPhase } from '../../engine/scannerEngine';
import { generateDefenseText } from '../../engine/defenseGenerator';
import { buildPetitionPdf, downloadPdfBytes, sharePdfBytes } from '../../engine/pdfGenerator';
import {
  NATIONAL_OFFICIAL_LINKS,
  STATE_DETRAN_LINKS,
  buildOfficialSearchUrl,
} from '../../data/officialLinks';
import { generateId } from '../../utils/validators';

interface WizardSteps6to10Props {
  step: number;
  record: CaseRecord;
  analysis: AnalysisResult;
  documents: GeneratedDocument[];
  attachments: AttachmentRecord[];
  onChange: (updater: (prev: CaseRecord) => CaseRecord) => void;
  onSaveDocument: (doc: GeneratedDocument) => Promise<void>;
  onAddAttachment: (att: AttachmentRecord) => Promise<void>;
  onDeleteAttachment: (id: string) => Promise<void>;
  onGoToCases: () => void;
}

const TriQuestion: React.FC<{
  label: string;
  helper?: string;
  value: TriAnswer;
  onChange: (v: TriAnswer) => void;
}> = ({ label, helper, value, onChange }) => (
  <div className="space-y-2 pb-3 border-b border-[#E8F0F8] last:border-b-0 last:pb-0">
    <p className="text-sm font-semibold text-[#0B2A4A] leading-snug">{label}</p>
    {helper && <p className="text-xs text-[#5B7183]">{helper}</p>}
    <div className="grid grid-cols-3 gap-2">
      {(
        [
          { id: 'sim', text: 'Sim' },
          { id: 'nao', text: 'Não' },
          { id: 'nao_sei', text: 'Não sei' },
        ] as const
      ).map((opt) => (
        <button
          key={opt.id}
          type="button"
          onClick={() => onChange(opt.id)}
          className={`py-2.5 px-2 rounded-xl text-xs font-semibold border transition ${
            value === opt.id
              ? 'bg-[#1479D1] text-white border-[#1479D1] shadow-xs'
              : 'bg-white text-[#0B2A4A] border-[#D6E4F0] hover:bg-[#F5FAFF]'
          }`}
        >
          {opt.text}
        </button>
      ))}
    </div>
  </div>
);

export const WizardSteps6to10: React.FC<WizardSteps6to10Props> = ({
  step,
  record,
  analysis,
  documents,
  attachments,
  onChange,
  onSaveDocument,
  onAddAttachment,
  onDeleteAttachment,
  onGoToCases,
}) => {
  // Step 9 state (editable petition text, variation, signature)
  const latestDoc = documents[0];
  const [draftText, setDraftText] = useState<string>(latestDoc?.text || '');
  const [draftTitle, setDraftTitle] = useState<string>(latestDoc?.title || '');
  const [variationIndex, setVariationIndex] = useState<number>(latestDoc?.variationIndex ?? 0);
  const [versionNum, setVersionNum] = useState<number>(latestDoc?.version ?? 1);
  const [signatureDataUrl, setSignatureDataUrl] = useState<string | undefined>(
    latestDoc?.signatureDataUrl
  );
  const [showSignaturePad, setShowSignaturePad] = useState(false);
  const [copied, setCopied] = useState(false);
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [savedToast, setSavedToast] = useState('');
  const [showAllFoundations, setShowAllFoundations] = useState(false);

  // Sync draft text when entering Step 9 for the first time or if empty
  useEffect(() => {
    if (step === 9 && !draftText) {
      const nextVer = (latestDoc?.version ?? 0) + 1;
      const gen = generateDefenseText(record, nextVer);
      setDraftText(gen.text);
      setDraftTitle(gen.title);
      setVariationIndex(gen.variationIndex);
      setVersionNum(nextVer);
    }
  }, [step, draftText, latestDoc, record]);

  const setScanner = (patch: Partial<ScannerAnswers>) =>
    onChange((prev) => ({
      ...prev,
      scanner: { ...prev.scanner, ...patch },
    }));

  // STEP 6 — Scanner de Nulidades guiado
  if (step === 6) {
    const s = record.scanner;
    const cat = record.fine.category;

    return (
      <div className="space-y-4 animate-fade-in">
        <div className="zm-card p-4 bg-gradient-to-r from-[#DCEEFF] to-[#F5FAFF] border-[#B8DAFA]">
          <div className="flex items-center gap-2 text-[#1479D1] font-bold text-xs uppercase tracking-wider">
            <ScanSearch className="w-4 h-4" />
            Scanner de Nulidades Guiado
          </div>
          <h2 className="font-display font-bold text-lg text-[#0B2A4A] mt-1">
            Vamos conferir os detalhes da sua notificação
          </h2>
          <p className="text-xs text-[#5B7183] mt-1">
            Responda apenas o que você consegue confirmar. Se não souber, marque <strong>“Não sei”</strong> — o aplicativo nunca inventa erro ou prova.
          </p>
        </div>

        {/* General questions */}
        <div className="zm-card p-4 space-y-4">
          <h3 className="font-display font-bold text-sm text-[#0B2A4A]">Verificação geral do documento</h3>

          <TriQuestion
            label="Todos os dados da placa, veículo, local, data e hora estão corretos?"
            value={s.dataCorrect}
            onChange={(v) => setScanner({ dataCorrect: v })}
          />
          <TriQuestion
            label="Algum campo obrigatório está em branco, ilegível ou contraditório?"
            value={s.blankOrContradictoryFields}
            onChange={(v) => setScanner({ blankOrContradictoryFields: v })}
          />
          <TriQuestion
            label="A descrição permite entender exatamente o que teria acontecido?"
            value={s.descriptionClear}
            onChange={(v) => setScanner({ descriptionClear: v })}
          />
          <TriQuestion
            label="O órgão e o agente (ou equipamento) estão identificados?"
            value={s.organAgentIdentified}
            onChange={(v) => setScanner({ organAgentIdentified: v })}
          />
          <TriQuestion
            label="A notificação da autuação foi expedida dentro do prazo de 30 dias?"
            helper="Confira a data da infração e a data de expedição impressas na folha."
            value={s.expeditedWithinDeadline}
            onChange={(v) => setScanner({ expeditedWithinDeadline: v })}
          />
          <TriQuestion
            label="Você recebeu as notificações corretamente no endereço cadastrado?"
            value={s.receivedCorrectAddress}
            onChange={(v) => setScanner({ receivedCorrectAddress: v })}
          />
          <TriQuestion
            label="Era você quem estava dirigindo o veículo?"
            value={s.wasDriving}
            onChange={(v) => setScanner({ wasDriving: v, otherPersonDriving: v === 'nao' ? 'sim' : s.otherPersonDriving })}
          />
          <TriQuestion
            label="O veículo estava com outra pessoa?"
            value={s.otherPersonDriving}
            onChange={(v) => setScanner({ otherPersonDriving: v })}
          />
          <TriQuestion
            label="Há suspeita de placa clonada ou veículo diferente na foto?"
            value={s.suspectedClonedPlate}
            onChange={(v) => setScanner({ suspectedClonedPlate: v })}
          />
          <TriQuestion
            label="Você recebeu mais de uma multa pelo mesmo fato (duplicidade)?"
            value={s.duplicateFine}
            onChange={(v) => setScanner({ duplicateFine: v })}
          />
          <TriQuestion
            label="Houve emergência, defeito ou sinalização escondida/ausente comprovável?"
            value={s.emergencyOrHiddenSign}
            onChange={(v) => setScanner({ emergencyOrHiddenSign: v })}
          />
          <TriQuestion
            label="Você tem alguma prova (foto, vídeo, nota, localização, comprovante ou testemunha)?"
            value={s.hasProof}
            onChange={(v) => setScanner({ hasProof: v })}
          />

          {s.hasProof === 'sim' && (
            <div>
              <label className="zm-label text-xs">Descreva rapidamente qual prova você tem</label>
              <input
                type="text"
                placeholder="Ex.: Foto da placa coberta por árvore, recibo de estacionamento..."
                value={s.proofDescription}
                onChange={(e) => setScanner({ proofDescription: e.target.value })}
                className="zm-input text-sm"
              />
            </div>
          )}
        </div>

        {/* Category-specific questions */}
        {cat === 'velocidade' && (
          <div className="zm-card p-4 space-y-4">
            <h3 className="font-display font-bold text-sm text-[#1479D1]">
              Perguntas específicas: Velocidade / Radar
            </h3>
            <TriQuestion
              label="O limite da via está informado na notificação?"
              value={s.speedLimitInformed}
              onChange={(v) => setScanner({ speedLimitInformed: v })}
            />
            <TriQuestion
              label="A velocidade medida e a velocidade considerada estão informadas?"
              value={s.speedsInformed}
              onChange={(v) => setScanner({ speedsInformed: v })}
            />
            <TriQuestion
              label="O equipamento (radar) está identificado com número/modelo?"
              value={s.equipmentProperlyIdentified}
              onChange={(v) => setScanner({ equipmentProperlyIdentified: v })}
            />
            <TriQuestion
              label="O local exato e o sentido da via estão informados?"
              value={s.exactLocationDirection}
              onChange={(v) => setScanner({ exactLocationDirection: v })}
            />
            <TriQuestion
              label="A foto mostra a placa e o veículo corretamente?"
              value={s.photoMatchesVehicle}
              onChange={(v) => setScanner({ photoMatchesVehicle: v })}
            />
            <TriQuestion
              label="A sinalização do limite de velocidade era visível no trecho?"
              value={s.speedSignVisible}
              onChange={(v) => setScanner({ speedSignVisible: v })}
            />
            <TriQuestion
              label="Há divergência entre a foto e os dados escritos (local, hora ou veículo)?"
              value={s.photoDataDivergence}
              onChange={(v) => setScanner({ photoDataDivergence: v })}
            />
          </div>
        )}

        {cat === 'sinalizacao' && (
          <div className="zm-card p-4 space-y-4">
            <h3 className="font-display font-bold text-sm text-[#1479D1]">
              Perguntas específicas: Sinalização / Avanço / Estacionamento
            </h3>
            <TriQuestion
              label="A placa ou sinalização existia e estava visível?"
              value={s.signExistedVisible}
              onChange={(v) => setScanner({ signExistedVisible: v })}
            />
            <TriQuestion
              label="Havia obra, desvio, agente orientando ou sinalização contraditória?"
              value={s.roadworkOrAgentDirecting}
              onChange={(v) => setScanner({ roadworkOrAgentDirecting: v })}
            />
            <TriQuestion
              label="O local descrito corresponde ao local real?"
              value={s.locationMatchesReal}
              onChange={(v) => setScanner({ locationMatchesReal: v })}
            />
            <TriQuestion
              label="Se há foto, ela comprova a situação completa ou só parte dela?"
              value={s.photoShowsFullSituation}
              onChange={(v) => setScanner({ photoShowsFullSituation: v })}
            />
            <TriQuestion
              label="Era embarque/desembarque permitido, emergência ou veículo autorizado?"
              value={s.boardingOrAuthorized}
              onChange={(v) => setScanner({ boardingOrAuthorized: v })}
            />
          </div>
        )}

        {cat === 'conduta' && (
          <div className="zm-card p-4 space-y-4">
            <h3 className="font-display font-bold text-sm text-[#1479D1]">
              Perguntas específicas: Celular, cinto, capacete e conduta
            </h3>
            <TriQuestion
              label="O condutor foi abordado/identificado na hora?"
              value={s.driverIdentifiedAtSpot}
              onChange={(v) => setScanner({ driverIdentifiedAtSpot: v })}
            />
            <div className="space-y-2 pb-3 border-b border-[#E8F0F8]">
              <p className="text-sm font-semibold text-[#0B2A4A]">A descrição é específica ou genérica?</p>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'especifica', text: 'Específica' },
                    { id: 'generica', text: 'Genérica' },
                    { id: 'nao_sei', text: 'Não sei' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setScanner({ descriptionSpecificOrGeneric: opt.id })}
                    className={`py-2.5 rounded-xl text-xs font-semibold border ${
                      s.descriptionSpecificOrGeneric === opt.id
                        ? 'bg-[#1479D1] text-white border-[#1479D1]'
                        : 'bg-white text-[#0B2A4A] border-[#D6E4F0]'
                    }`}
                  >
                    {opt.text}
                  </button>
                ))}
              </div>
            </div>
            <TriQuestion
              label="Há apenas relato do agente (sem foto/vídeo)?"
              value={s.onlyAgentReport}
              onChange={(v) => setScanner({ onlyAgentReport: v })}
            />
          </div>
        )}

        {cat === 'documento' && (
          <div className="zm-card p-4 space-y-4">
            <h3 className="font-display font-bold text-sm text-[#1479D1]">
              Perguntas específicas: Documento, licenciamento e equipamento
            </h3>
            <TriQuestion
              label="O documento (CRLV/CNH) já estava válido na data da infração?"
              value={s.documentValidAtDate}
              onChange={(v) => setScanner({ documentValidAtDate: v })}
            />
            <TriQuestion
              label="O pagamento já tinha sido feito antes da autuação?"
              value={s.paymentAlreadyMade}
              onChange={(v) => setScanner({ paymentAlreadyMade: v })}
            />
            <TriQuestion
              label="O defeito foi corrigido e você tem nota/comprovante?"
              value={s.defectFixedWithReceipt}
              onChange={(v) => setScanner({ defectFixedWithReceipt: v })}
            />
            <TriQuestion
              label="A responsabilidade foi atribuída à pessoa errada (ex.: veículo já vendido ou dever de outro)?"
              value={s.wrongPersonAttributed}
              onChange={(v) => setScanner({ wrongPersonAttributed: v })}
            />
          </div>
        )}

        {(cat === 'ppd_suspensao' || record.phase === 'ppd_suspensao') && (
          <div className="zm-card p-4 space-y-4">
            <h3 className="font-display font-bold text-sm text-[#D92D20]">
              Perguntas específicas: PPD e suspensão
            </h3>
            <TriQuestion
              label="O motorista possui Permissão Para Dirigir (PPD / CNH provisória)?"
              value={s.isPPD}
              onChange={(v) => setScanner({ isPPD: v })}
            />
            <TriQuestion
              label="Já existe reincidência em infração média durante a PPD?"
              value={s.ppdRecidivismMedium}
              onChange={(v) => setScanner({ ppdRecidivismMedium: v })}
            />
            <TriQuestion
              label="Já existe processo administrativo de suspensão ou cassação aberto?"
              value={s.suspensionProcessExists}
              onChange={(v) => setScanner({ suspensionProcessExists: v })}
            />
          </div>
        )}

        <div className="zm-card p-4 space-y-2">
          <label className="zm-label text-xs">
            Algum fato verdadeiro adicional que você quer registrar na defesa? (opcional)
          </label>
          <textarea
            rows={3}
            placeholder="Conte apenas fatos reais e verificáveis..."
            value={s.additionalFacts}
            onChange={(e) => setScanner({ additionalFacts: e.target.value })}
            className="zm-input text-sm !min-h-[84px]"
          />
        </div>
      </div>
    );
  }

  // STEP 7 — Resultado da análise
  if (step === 7) {
    const deadlineInfo = getDeadlineInfo(record.fine.deadlineDate);

    return (
      <div className="space-y-4 animate-fade-in">
        <div>
          <h2 className="font-display font-bold text-xl text-[#0B2A4A]">Resultado da análise</h2>
          <p className="text-sm text-[#5B7183] mt-1">
            Resumo transparente baseado apenas nas informações que você forneceu. Não exibimos percentual falso de chance nem prometemos anulação.
          </p>
        </div>

        {/* Summary Card */}
        <div className="zm-card p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#1479D1]">
                Fase identificada
              </span>
              <p className="font-display font-bold text-base text-[#0B2A4A]">
                {PHASE_LABELS[record.phase]}
              </p>
            </div>
            <DeadlineBadge info={deadlineInfo} />
          </div>

          <div className="p-3.5 rounded-2xl bg-[#EEF6FF] border border-[#C6E1FA]">
            <p className="text-xs font-bold uppercase tracking-wider text-[#1479D1]">
              Caminho recomendado
            </p>
            <p className="font-display font-bold text-sm text-[#0B2A4A] mt-0.5">
              {analysis.recommendedPathTitle}
            </p>
            <p className="text-xs text-[#172B3A] mt-1 leading-relaxed">{analysis.recommendedPath}</p>
          </div>
        </div>

        {/* No strong foundation transparency card */}
        {analysis.noStrongFound && (
          <div className="zm-card p-4 bg-amber-50/70 border-amber-200 space-y-2.5">
            <h3 className="font-display font-bold text-sm text-amber-950 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#D97706]" />
              Nenhum erro formal forte foi identificado até agora
            </h3>
            <p className="text-xs text-amber-900 leading-relaxed">
              Com base nas respostas atuais, não apareceu uma inconsistência objetiva evidente. Veja suas alternativas reais antes de decidir:
            </p>
            <ul className="text-xs text-amber-900 space-y-1 list-disc pl-4">
              <li>Pedir cópia completa do Auto de Infração (AIT) e das notificações ao órgão para conferir detalhes ocultos;</li>
              <li>Indicar o real condutor, se outra pessoa dirigia e ainda estiver no prazo;</li>
              <li>Pedir advertência por escrito (art. 267 do CTB), se for infração leve ou média e sem outra multa nos últimos 12 meses;</li>
              <li>Avaliar o pagamento com desconto no prazo (ou via SNE, lembrando que o SNE 40% exige abrir mão de recorrer);</li>
              <li>Procurar advogado ou especialista em trânsito para casos complexos;</li>
              <li>Ou avançar e gerar uma defesa contendo somente os fatos verdadeiros informados por você.</li>
            </ul>
          </div>
        )}

        {/* Foundations grouped by strength */}
        {analysis.strong.length > 0 && (
          <div className="zm-card p-4 space-y-2.5">
            <h3 className="font-display font-bold text-sm text-[#159947] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              Fundamentos mais fortes ({analysis.strong.length})
            </h3>
            {analysis.strong.map((m) => (
              <div key={m.foundation.id} className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200">
                <p className="font-semibold text-sm text-[#0B2A4A]">{m.foundation.title}</p>
                <p className="text-xs text-[#172B3A] mt-1">{m.reason}</p>
                <p className="text-[11px] text-[#5B7183] mt-1">{m.foundation.legalBasis}</p>
              </div>
            ))}
          </div>
        )}

        {analysis.possible.length > 0 && (
          <div className="zm-card p-4 space-y-2.5">
            <h3 className="font-display font-bold text-sm text-[#D97706] flex items-center gap-2">
              <HelpCircle className="w-4 h-4" />
              Fundamentos possíveis — dependem de prova ou conferência ({analysis.possible.length})
            </h3>
            {analysis.possible.map((m) => (
              <div key={m.foundation.id} className="p-3 rounded-xl bg-amber-50/50 border border-amber-200">
                <p className="font-semibold text-sm text-[#0B2A4A]">{m.foundation.title}</p>
                <p className="text-xs text-[#172B3A] mt-1">{m.reason}</p>
                <p className="text-[11px] text-[#5B7183] mt-1">{m.foundation.riskAlert}</p>
              </div>
            ))}
          </div>
        )}

        {analysis.weak.length > 0 && (
          <div className="zm-card p-4 space-y-2.5">
            <h3 className="font-display font-bold text-sm text-[#5B7183]">
              Pontos mais fracos ({analysis.weak.length})
            </h3>
            {analysis.weak.map((m) => (
              <div key={m.foundation.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <p className="font-semibold text-sm text-[#0B2A4A]">{m.foundation.title}</p>
                <p className="text-xs text-[#5B7183] mt-1">{m.reason}</p>
              </div>
            ))}
          </div>
        )}

        {/* Missing proofs & Risks */}
        {analysis.missingProofs.length > 0 && (
          <div className="zm-card p-4 space-y-2">
            <h3 className="font-display font-bold text-sm text-[#0B2A4A]">
              Documentos e provas recomendados
            </h3>
            <ul className="space-y-1.5 text-xs text-[#172B3A]">
              {analysis.missingProofs.map((proof) => (
                <li key={proof} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#1479D1] shrink-0 mt-0.5" />
                  <span>{proof}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {analysis.risks.length > 0 && (
          <div className="zm-card p-4 space-y-2 border-red-200 bg-red-50/40">
            <h3 className="font-display font-bold text-sm text-[#D92D20] flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              Riscos e cuidados
            </h3>
            <ul className="space-y-1.5 text-xs text-[#172B3A]">
              {analysis.risks.map((r) => (
                <li key={r} className="leading-relaxed">• {r}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  }

  // STEP 8 — Escolher fundamentos, provas, pedido e tom
  if (step === 8) {
    const matchedIds = new Set([
      ...analysis.strong.map((m) => m.foundation.id),
      ...analysis.possible.map((m) => m.foundation.id),
      ...analysis.weak.map((m) => m.foundation.id),
    ]);
    const allPhaseFoundations = getAllAvailableFoundationsForPhase(record.phase);
    const matchedFoundations = allPhaseFoundations.filter((f) => matchedIds.has(f.id));
    const otherFoundations = allPhaseFoundations.filter((f) => !matchedIds.has(f.id));

    const toggleFoundation = (id: string) => {
      onChange((prev) => {
        const exists = prev.selectedFoundationIds.includes(id);
        return {
          ...prev,
          selectedFoundationIds: exists
            ? prev.selectedFoundationIds.filter((x) => x !== id)
            : [...prev.selectedFoundationIds, id],
        };
      });
    };

    const defaultProofOptions = [
      'Cópia da Notificação recebida (Autuação / Penalidade / Decisão)',
      'Cópia da CNH ou RG/CPF do requerente',
      'Cópia do CRLV-e (documento do veículo)',
      'Cópia do Auto de Infração de Trânsito (AIT), se disponível',
      'Fotos ou vídeos do local / sinalização / veículo',
      'Comprovante de pagamento / documento válido na data',
      'Procuração ou contrato social (se representante ou PJ)',
      'Boletim de Ocorrência (B.O.), se aplicável',
      'Extrato de pontuação da CNH (para advertência por escrito)',
    ];

    const toggleProof = (item: string) => {
      onChange((prev) => {
        const exists = prev.selectedProofs.includes(item);
        return {
          ...prev,
          selectedProofs: exists
            ? prev.selectedProofs.filter((x) => x !== item)
            : [...prev.selectedProofs, item],
        };
      });
    };

    return (
      <div className="space-y-4 animate-fade-in">
        <div>
          <h2 className="font-display font-bold text-xl text-[#0B2A4A]">
            Montar sua defesa técnica
          </h2>
          <p className="text-sm text-[#5B7183] mt-1">
            Marque somente os fundamentos verdadeiros que você deseja incluir e os documentos que vai anexar.
          </p>
        </div>

        {/* Foundations selection */}
        <div className="zm-card p-4 space-y-3">
          <h3 className="font-display font-bold text-sm text-[#0B2A4A]">
            Fundamentos sugeridos pela análise ({matchedFoundations.length})
          </h3>
          {matchedFoundations.length === 0 ? (
            <p className="text-xs text-[#5B7183]">
              Nenhum fundamento específico foi marcado automaticamente. Você pode abrir a biblioteca completa abaixo se houver algum fato real que queira incluir.
            </p>
          ) : (
            <div className="space-y-2">
              {matchedFoundations.map((f) => {
                const checked = record.selectedFoundationIds.includes(f.id);
                return (
                  <label
                    key={f.id}
                    className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition ${
                      checked ? 'border-[#1479D1] bg-[#F2F8FF]' : 'border-[#D6E4F0] bg-white'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleFoundation(f.id)}
                      className="w-4 h-4 mt-0.5 accent-[#1479D1] shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0B2A4A]">{f.title}</p>
                      <p className="text-xs text-[#5B7183] mt-0.5">{f.shortDescription}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          )}

          {otherFoundations.length > 0 && (
            <div className="pt-2 border-t border-[#E6EFF7]">
              <button
                type="button"
                onClick={() => setShowAllFoundations((v) => !v)}
                className="text-xs font-bold text-[#1479D1]"
              >
                {showAllFoundations
                  ? 'Ocultar demais fundamentos da biblioteca'
                  : `Ver outros fundamentos disponíveis (${otherFoundations.length})`}
              </button>
              {showAllFoundations && (
                <div className="space-y-2 mt-2.5">
                  {otherFoundations.map((f) => {
                    const checked = record.selectedFoundationIds.includes(f.id);
                    return (
                      <label
                        key={f.id}
                        className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition ${
                          checked ? 'border-[#1479D1] bg-[#F2F8FF]' : 'border-[#D6E4F0] bg-white'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleFoundation(f.id)}
                          className="w-4 h-4 mt-0.5 accent-[#1479D1] shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#0B2A4A]">{f.title}</p>
                          <p className="text-[11px] text-[#5B7183] mt-0.5">{f.legalBasis}</p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Main request & Tone */}
        <div className="zm-card p-4 space-y-4">
          <div>
            <label className="zm-label">Pedido principal do documento</label>
            <select
              value={record.mainRequest}
              onChange={(e) =>
                onChange((prev) => ({ ...prev, mainRequest: e.target.value as MainRequestType }))
              }
              className="zm-input text-sm"
            >
              <option value="arquivamento_auto">Arquivamento / cancelamento do Auto de Infração</option>
              <option value="cancelamento_penalidade">Cancelamento da penalidade e dos pontos</option>
              <option value="reconhecimento_nulidade">Reconhecimento de nulidade / proteção da PPD</option>
              <option value="advertencia_escrito">Conversão em advertência por escrito (art. 267 CTB)</option>
              <option value="outro">Outro pedido compatível com a fase</option>
            </select>
          </div>

          <div>
            <label className="zm-label">Estilo da redação</label>
            <div className="grid grid-cols-2 gap-2.5">
              {(
                [
                  { id: 'formal', label: 'Mais formal', desc: 'Linguagem administrativa clássica' },
                  { id: 'direta', label: 'Mais direta', desc: 'Objetiva e clara, sem rodeios' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onChange((prev) => ({ ...prev, tone: t.id as ToneStyle }))}
                  className={`p-3 rounded-xl border text-left transition ${
                    record.tone === t.id
                      ? 'border-[#1479D1] bg-[#F2F8FF]'
                      : 'border-[#D6E4F0] bg-white'
                  }`}
                >
                  <div className="font-bold text-xs text-[#0B2A4A]">{t.label}</div>
                  <div className="text-[11px] text-[#5B7183] mt-0.5">{t.desc}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Proofs */}
        <div className="zm-card p-4 space-y-3">
          <h3 className="font-display font-bold text-sm text-[#0B2A4A]">
            Provas e documentos que você vai anexar
          </h3>
          <div className="space-y-2">
            {defaultProofOptions.map((item) => {
              const checked = record.selectedProofs.includes(item);
              return (
                <label key={item} className="flex items-start gap-2.5 text-xs text-[#172B3A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleProof(item)}
                    className="w-4 h-4 mt-0.5 accent-[#1479D1] shrink-0"
                  />
                  <span>{item}</span>
                </label>
              );
            })}
          </div>
          <div>
            <label className="zm-label text-xs">Outras provas (uma por linha, opcional)</label>
            <textarea
              rows={2}
              placeholder="Ex.: Declaração de atendimento hospitalar de 12/05..."
              value={record.customProofs}
              onChange={(e) => onChange((prev) => ({ ...prev, customProofs: e.target.value }))}
              className="zm-input text-xs !min-h-[68px]"
            />
          </div>
        </div>
      </div>
    );
  }

  // STEP 9 — Revisar, variar, assinar e baixar PDF
  if (step === 9) {
    const missingFields: string[] = [];
    if (!record.personSnapshot.name.trim()) missingFields.push('Nome do requerente');
    if (!record.personSnapshot.cpfCnpj.trim()) missingFields.push('CPF/CNPJ');
    if (!record.personSnapshot.address.trim()) missingFields.push('Endereço');
    if (!record.vehicleSnapshot.plate.trim()) missingFields.push('Placa do veículo');
    if (!record.fine.aitNumber.trim()) missingFields.push('Número do AIT');
    if (!record.fine.organName.trim()) missingFields.push('Órgão autuador');
    if (!record.fine.deadlineDate.trim()) missingFields.push('Data limite impressa');

    const handleNewVariation = () => {
      const nextVar = (variationIndex + 1) % 12;
      const nextVer = versionNum + 1;
      const gen = generateDefenseText(record, nextVer, nextVar);
      setDraftText(gen.text);
      setDraftTitle(gen.title);
      setVariationIndex(gen.variationIndex);
      setVersionNum(nextVer);
      setSavedToast(`Nova variação aplicada (Estrutura ${gen.variationIndex + 1} de 12).`);
      setTimeout(() => setSavedToast(''), 3000);
    };

    const persistDocVersion = async (): Promise<GeneratedDocument> => {
      const doc: GeneratedDocument = {
        id: generateId('doc'),
        caseId: record.id,
        version: versionNum,
        variationIndex,
        tone: record.tone,
        title: draftTitle || 'Requerimento Administrativo',
        text: draftText,
        signatureDataUrl,
        createdAt: new Date().toISOString(),
      };
      await onSaveDocument(doc);
      onChange((prev) => ({
        ...prev,
        status: prev.status === 'rascunho' ? 'aguardando_protocolo' : prev.status,
        lastDocumentGeneratedAt: doc.createdAt,
        dataEditedAfterDocument: false,
      }));
      return doc;
    };

    const getPdfFileName = () => {
      const aitSlug = (record.fine.aitNumber || 'sem-ait').replace(/[^a-zA-Z0-9-]/g, '');
      return `Defesa_AIT_${aitSlug}_v${versionNum}.pdf`;
    };

    const handleDownloadPdf = async () => {
      setGeneratingPdf(true);
      try {
        await persistDocVersion();
        const bytes = await buildPetitionPdf({
          text: draftText,
          aitNumber: record.fine.aitNumber,
          title: draftTitle,
          signatureDataUrl,
        });
        downloadPdfBytes(bytes, getPdfFileName());
        setSavedToast('PDF A4 gerado e salvo no histórico do caso!');
        setTimeout(() => setSavedToast(''), 3500);
      } catch (err) {
        alert('Erro ao gerar o PDF. Tente novamente.');
        console.error(err);
      } finally {
        setGeneratingPdf(false);
      }
    };

    const handleSharePdf = async () => {
      setGeneratingPdf(true);
      try {
        await persistDocVersion();
        const bytes = await buildPetitionPdf({
          text: draftText,
          aitNumber: record.fine.aitNumber,
          title: draftTitle,
          signatureDataUrl,
        });
        const shared = await sharePdfBytes(bytes, getPdfFileName(), draftTitle);
        if (!shared) {
          downloadPdfBytes(bytes, getPdfFileName());
          setSavedToast('Compartilhamento direto indisponível neste navegador — o PDF foi baixado.');
          setTimeout(() => setSavedToast(''), 4000);
        }
      } finally {
        setGeneratingPdf(false);
      }
    };

    const handleCopyText = async () => {
      await navigator.clipboard.writeText(draftText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    };

    const handleSaveOnly = async () => {
      await persistDocVersion();
      setSavedToast(`Versão ${versionNum} salva no histórico do caso!`);
      setTimeout(() => setSavedToast(''), 3000);
    };

    return (
      <div className="space-y-4 animate-fade-in">
        <div>
          <h2 className="font-display font-bold text-xl text-[#0B2A4A]">Revisar e baixar PDF</h2>
          <p className="text-sm text-[#5B7183] mt-1">
            Revise cada detalhe antes de baixar. Você pode editar o texto livremente ou trocar entre as 12 estruturas de redação sem mudar os fatos.
          </p>
        </div>

        {missingFields.length > 0 && (
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-1">
            <p className="font-bold flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-[#D97706]" />
              Campos recomendados ainda em branco:
            </p>
            <p>{missingFields.join(', ')}. Você pode voltar e preencher ou completar diretamente no texto abaixo.</p>
          </div>
        )}

        {savedToast && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-[#159947] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{savedToast}</span>
          </div>
        )}

        {/* Variation bar */}
        <div className="zm-card p-3.5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-bold text-[#0B2A4A]">
              Versão {versionNum} • Estrutura {variationIndex + 1} de 12
            </p>
            <p className="text-[11px] text-[#5B7183]">
              Muda a organização e a redação mantendo os fatos verdadeiros.
            </p>
          </div>
          <button
            type="button"
            onClick={handleNewVariation}
            className="px-3.5 py-2 rounded-xl bg-[#DCEEFF] text-[#0B2A4A] text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#CBE4FF]"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Gerar outra versão
          </button>
        </div>

        {/* Editable Petition Preview */}
        <div className="zm-card p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#0B2A4A] flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-[#1479D1]" />
              Prévia editável do documento (A4 limpo, sem marca do app)
            </span>
          </div>
          <textarea
            rows={18}
            value={draftText}
            onChange={(e) => setDraftText(e.target.value)}
            className="w-full p-3.5 rounded-xl border border-[#D6E4F0] bg-[#FDFEFF] font-petition text-[13.5px] leading-relaxed text-[#172B3A] focus:outline-none focus:border-[#1479D1]"
          />
        </div>

        {/* Signature Guidance & Optional Pad */}
        <div className="zm-card p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-display font-bold text-sm text-[#0B2A4A] flex items-center gap-1.5">
                <PenTool className="w-4 h-4 text-[#1479D1]" />
                Assinatura do documento
              </h3>
              <p className="text-xs text-[#5B7183] mt-1 leading-relaxed">
                O requerimento precisa ser assinado pelo requerente. Recomendamos assinar o PDF baixado com <strong>assinatura eletrônica gov.br</strong> (gratuita) ou imprimir, assinar à caneta e digitalizar, conforme o canal do órgão.
              </p>
            </div>
          </div>

          <ExternalOfficialLink
            href="https://assinador.iti.br/"
            label="Assinador Eletrônico gov.br (oficial)"
            sublabel="Baixe o PDF abaixo e assine gratuitamente com sua conta gov.br Prata ou Ouro."
          />

          <button
            type="button"
            onClick={() => setShowSignaturePad((v) => !v)}
            className="text-xs font-bold text-[#1479D1]"
          >
            {showSignaturePad
              ? 'Ocultar quadro de assinatura desenhada'
              : 'Opcional: desenhar assinatura na tela para incluir como imagem no PDF'}
          </button>

          {showSignaturePad && (
            <div className="space-y-2">
              <p className="text-[11px] text-[#D97706] bg-amber-50 p-2.5 rounded-xl border border-amber-200">
                Aviso: alguns órgãos podem exigir assinatura manuscrita digitalizada ou assinatura eletrônica validável (gov.br). Nunca assinamos automaticamente por você.
              </p>
              <SignaturePad initialDataUrl={signatureDataUrl} onChange={setSignatureDataUrl} />
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div className="space-y-2.5">
          <button
            type="button"
            disabled={generatingPdf}
            onClick={handleDownloadPdf}
            className="w-full zm-btn-primary text-base"
          >
            <Download className="w-5 h-5" />
            {generatingPdf ? 'Gerando PDF A4...' : 'Baixar PDF pronto (A4)'}
          </button>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              disabled={generatingPdf}
              onClick={handleSharePdf}
              className="zm-btn-secondary !min-h-[46px] text-xs px-2"
            >
              <Share2 className="w-4 h-4" />
              Compartilhar
            </button>
            <button
              type="button"
              onClick={handleCopyText}
              className="zm-btn-outline !min-h-[46px] text-xs px-2"
            >
              {copied ? <Check className="w-4 h-4 text-[#159947]" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copiado' : 'Copiar texto'}
            </button>
            <button
              type="button"
              onClick={handleSaveOnly}
              className="zm-btn-outline !min-h-[46px] text-xs px-2"
            >
              <Save className="w-4 h-4" />
              Salvar versão
            </button>
          </div>
        </div>
      </div>
    );
  }

  // STEP 10 — Protocolar e acompanhar
  const protocolAtts = attachments.filter((a) => a.kind === 'comprovante_protocolo');
  const ufLinks = STATE_DETRAN_LINKS.filter(
    (l) => !record.fine.organUf || l.uf === record.fine.organUf
  ).slice(0, 4);

  const handleProtocolUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      await onAddAttachment({
        id: generateId('att'),
        caseId: record.id,
        kind: 'comprovante_protocolo',
        name: file.name,
        mimeType: file.type || 'application/octet-stream',
        dataUrl: String(reader.result || ''),
        createdAt: new Date().toISOString(),
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div>
        <h2 className="font-display font-bold text-xl text-[#0B2A4A]">Protocolar e acompanhar</h2>
        <p className="text-sm text-[#5B7183] mt-1">
          O protocolo deve ser enviado ao <strong>órgão que autuou</strong> ({record.fine.organName || 'informado na notificação'}), dentro da data limite ({formatCivilDateBR(record.fine.deadlineDate)}).
        </p>
      </div>

      {/* Checklist */}
      <div className="zm-card p-4 space-y-2.5">
        <h3 className="font-display font-bold text-sm text-[#0B2A4A]">
          Passo a passo para protocolar
        </h3>
        <ol className="text-xs text-[#172B3A] space-y-2 list-decimal pl-4 leading-relaxed">
          <li>Acesse o site ou aplicativo oficial do <strong>órgão autuador</strong> (não envie automaticamente para o DETRAN se a multa for de Prefeitura, PRF, DNIT ou DER).</li>
          <li>Procure a opção de <strong>Defesa da Autuação</strong>, <strong>Recurso à JARI</strong> ou <strong>Protocolo de Multas</strong>.</li>
          <li>Anexe o <strong>PDF assinado</strong> + cópia da notificação + CNH/RG + CRLV + provas citadas.</li>
          <li>Envie até a data limite impressa na notificação e guarde o número do protocolo abaixo.</li>
        </ol>
      </div>

      {/* Suggested official channels */}
      <div className="zm-card p-4 space-y-2.5">
        <h3 className="font-display font-bold text-sm text-[#0B2A4A]">Canais oficiais úteis</h3>
        <div className="space-y-2">
          {NATIONAL_OFFICIAL_LINKS.filter(
            (l) =>
              l.organType === 'NACIONAL' || l.organType === record.fine.organType
          ).map((l) => (
            <ExternalOfficialLink key={l.id} href={l.url} label={l.name} sublabel={l.description} />
          ))}
          {record.fine.organType === 'PREFEITURA' || record.fine.organType === 'OUTRO' ? (
            <ExternalOfficialLink
              href={buildOfficialSearchUrl(record.fine.organName, record.fine.organCity, record.fine.organUf)}
              label={`Buscar portal oficial: ${record.fine.organName || 'Órgão Municipal'}`}
              sublabel="Busca guiada para encontrar o site .gov.br oficial sem inventar endereço."
            />
          ) : (
            ufLinks.map((l) => (
              <ExternalOfficialLink key={l.id} href={l.url} label={l.name} sublabel={l.description} />
            ))
          )}
        </div>
      </div>

      {/* Register Protocol */}
      <div className="zm-card p-4 space-y-3.5">
        <h3 className="font-display font-bold text-sm text-[#0B2A4A] flex items-center gap-2">
          <Send className="w-4 h-4 text-[#1479D1]" />
          Registrar número do protocolo
        </h3>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="zm-label text-xs">Número do protocolo</label>
            <input
              type="text"
              placeholder="Ex.: 2026-0098412"
              value={record.protocol.protocolNumber}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  status: e.target.value.trim() ? 'protocolado' : prev.status,
                  protocol: { ...prev.protocol, protocolNumber: e.target.value },
                }))
              }
              className="zm-input text-sm"
            />
          </div>
          <div>
            <label className="zm-label text-xs">Data do protocolo</label>
            <input
              type="date"
              value={record.protocol.protocolDate || getTodayCivil()}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  protocol: { ...prev.protocol, protocolDate: e.target.value },
                }))
              }
              className="zm-input text-sm"
            />
          </div>
        </div>

        <div>
          <label className="zm-label text-xs">Canal utilizado</label>
          <input
            type="text"
            placeholder="Ex.: Portal online do órgão, Correios (AR), presencial..."
            value={record.protocol.channelUsed}
            onChange={(e) =>
              onChange((prev) => ({
                ...prev,
                protocol: { ...prev.protocol, channelUsed: e.target.value },
              }))
            }
            className="zm-input text-sm"
          />
        </div>

        <div>
          <label className="zm-label text-xs">Comprovante do protocolo (foto ou PDF local)</label>
          <label className="cursor-pointer mt-1 flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-[#1479D1] bg-[#F5FAFF] text-xs font-bold text-[#1479D1]">
            <Upload className="w-4 h-4" />
            Anexar comprovante no aparelho
            <input
              type="file"
              accept="image/*,application/pdf"
              className="hidden"
              onChange={handleProtocolUpload}
            />
          </label>
          {protocolAtts.length > 0 && (
            <div className="space-y-1.5 mt-2">
              {protocolAtts.map((att) => (
                <div
                  key={att.id}
                  className="flex items-center justify-between p-2 rounded-xl bg-[#F7FBFF] border border-[#D6E4F0] text-xs"
                >
                  <span className="truncate font-medium text-[#0B2A4A]">{att.name}</span>
                  <button
                    type="button"
                    onClick={() => onDeleteAttachment(att.id)}
                    className="p-1 text-[#D92D20]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <button type="button" onClick={onGoToCases} className="w-full zm-btn-primary">
        <CheckCircle2 className="w-5 h-5" />
        Concluir e acompanhar em Meus Casos
      </button>
    </div>
  );
};
