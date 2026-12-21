import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  TrendingDown,
  Calculator,
  CheckCircle2,
  ChevronRight,
  Scale,
  Clock,
  PiggyBank,
  Smartphone,
  Upload,
  Trash2,
  Copy,
  Check,
  AlertTriangle,
  AlertCircle,
  BookOpen,
  FileText,
  RotateCcw,
  Save,
} from 'lucide-react';
import type { AppSettings, AttachmentRecord } from '../types';
import { ExternalOfficialLink } from '../components/BrandLogo';
import { dbService } from '../db/database';
import { formatCurrencyInput, generateId, onlyDigits } from '../utils/validators';

interface FinanciamentoScreenProps {
  settings: AppSettings;
  onSaveSettings: (s: AppSettings) => Promise<void>;
  onBack: () => void;
}

type LessonKey = 'fin_aula1' | 'fin_aula2' | 'fin_aula3';

const MONTHLY_CHECKLIST = [
  { id: 'm_parcela', label: 'Paguei a parcela normal do mês em dia' },
  { id: 'm_extra', label: 'Fiz a antecipação / amortização com o valor extra' },
  { id: 'm_comp', label: 'Guardei o comprovante da antecipação aqui no aplicativo' },
  { id: 'm_prazo', label: 'Conferi o novo saldo devedor e os meses cortados no app do banco' },
] as const;

const RECEIPTS_CASE_ID = 'financing_receipts';

/**
 * Simulates Price-table financing amortization reducing term (prazo).
 */
function simulateAmortization(
  installment: number,
  remainingMonths: number,
  extraMonthly: number,
  monthlyRatePct: number
) {
  if (installment <= 0 || remainingMonths <= 0) {
    return { newMonths: 0, monthsCut: 0, interestSaved: 0, totalWithoutExtra: 0, totalWithExtra: 0 };
  }
  const r = Math.max(0.001, monthlyRatePct / 100);
  // Present value (remaining principal) of standard Price installments
  const pv = installment * ((1 - Math.pow(1 + r, -remainingMonths)) / r);
  const totalWithoutExtra = installment * remainingMonths;

  if (extraMonthly <= 0) {
    return {
      newMonths: remainingMonths,
      monthsCut: 0,
      interestSaved: 0,
      totalWithoutExtra,
      totalWithExtra: totalWithoutExtra,
    };
  }

  let balance = pv;
  let months = 0;
  let totalPaid = 0;
  const maxIter = remainingMonths + 12;

  while (balance > 0.01 && months < maxIter) {
    const interest = balance * r;
    const dueWithInterest = balance + interest;
    const payment = Math.min(dueWithInterest, installment + extraMonthly);
    balance = dueWithInterest - payment;
    totalPaid += payment;
    months++;
  }

  const monthsCut = Math.max(0, remainingMonths - months);
  const interestSaved = Math.max(0, totalWithoutExtra - totalPaid);

  return {
    newMonths: months,
    monthsCut,
    interestSaved,
    totalWithoutExtra,
    totalWithExtra: totalPaid,
  };
}

export const FinanciamentoScreen: React.FC<FinanciamentoScreenProps> = ({
  settings,
  onSaveSettings,
  onBack,
}) => {
  const completedLessons = settings.financingCompletedLessons || [];
  const monthlyChecked = settings.financingMonthlyChecklist || [];
  const savedPlan = settings.financingPlan;

  const [activeLesson, setActiveLesson] = useState<LessonKey | null>(null);
  const [installmentStr, setInstallmentStr] = useState(savedPlan?.installmentAmount || '1.200,00');
  const [remainingMonths, setRemainingMonths] = useState(String(savedPlan?.remainingMonths || 36));
  const [extraStr, setExtraStr] = useState(savedPlan?.extraMonthly || '200,00');
  const [rateStr, setRateStr] = useState(savedPlan?.monthlyRatePct || '1,8');
  const [planSavedToast, setPlanSavedToast] = useState(false);
  const [copiedMsg, setCopiedMsg] = useState(false);
  const [receipts, setReceipts] = useState<AttachmentRecord[]>([]);

  useEffect(() => {
    dbService.listAttachmentsByCase(RECEIPTS_CASE_ID).then(setReceipts);
  }, []);

  const numInstallment = Number(onlyDigits(installmentStr)) / 100 || 0;
  const numMonths = Math.max(1, Math.min(120, Number(remainingMonths) || 0));
  const numExtra = Number(onlyDigits(extraStr)) / 100 || 0;
  const numRate = Math.max(0.1, Math.min(10, Number(rateStr.replace(',', '.')) || 1.8));

  const sim = useMemo(
    () => simulateAmortization(numInstallment, numMonths, numExtra, numRate),
    [numInstallment, numMonths, numExtra, numRate]
  );

  const formatBRL = (val: number) =>
    val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  const toggleLessonDone = async (key: LessonKey) => {
    const exists = completedLessons.includes(key);
    const next = exists
      ? completedLessons.filter((k) => k !== key)
      : [...completedLessons, key];
    await onSaveSettings({ ...settings, financingCompletedLessons: next });
  };

  const toggleMonthlyCheck = async (id: string) => {
    const exists = monthlyChecked.includes(id);
    const next = exists
      ? monthlyChecked.filter((k) => k !== id)
      : [...monthlyChecked, id];
    await onSaveSettings({ ...settings, financingMonthlyChecklist: next });
  };

  const resetMonthlyChecklist = async () => {
    await onSaveSettings({ ...settings, financingMonthlyChecklist: [] });
  };

  const handleSavePlan = async () => {
    await onSaveSettings({
      ...settings,
      financingPlan: {
        installmentAmount: installmentStr,
        remainingMonths: numMonths,
        extraMonthly: extraStr,
        monthlyRatePct: rateStr,
        monthsCut: sim.monthsCut,
        estimatedSavings: sim.interestSaved,
        monthsCompleted: savedPlan?.monthsCompleted || 0,
        savedAt: new Date().toISOString(),
      },
    });
    setPlanSavedToast(true);
    setTimeout(() => setPlanSavedToast(false), 3000);
  };

  const handleIncrementProgress = async (delta: number) => {
    if (!savedPlan) return;
    const nextCount = Math.max(0, Math.min(savedPlan.remainingMonths, (savedPlan.monthsCompleted || 0) + delta));
    await onSaveSettings({
      ...settings,
      financingPlan: { ...savedPlan, monthsCompleted: nextCount },
    });
  };

  const handleUploadReceipt = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      alert('O arquivo é maior que 8 MB. Envie uma imagem ou PDF menor.');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const att: AttachmentRecord = {
        id: generateId('att'),
        caseId: RECEIPTS_CASE_ID,
        kind: 'prova',
        name: file.name,
        mimeType: file.type || 'application/octet-stream',
        dataUrl: String(reader.result || ''),
        createdAt: new Date().toISOString(),
      };
      await dbService.saveAttachment(att);
      setReceipts((prev) => [att, ...prev]);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleDeleteReceipt = async (id: string) => {
    await dbService.deleteAttachment(id);
    setReceipts((prev) => prev.filter((r) => r.id !== id));
  };

  const managerScript =
    'Olá! Sou titular do financiamento de veículo (CPF XXX.XXX.XXX-XX, contrato nº XXXX). Gostaria de solicitar o demonstrativo atualizado do saldo devedor com desconto proporcional dos juros futuros para quitação/antecipação das últimas parcelas (art. 52, § 2º, do Código de Defesa do Consumidor), além da taxa efetiva mensal do meu contrato para avaliação. Obrigado!';

  const handleCopyScript = async () => {
    await navigator.clipboard.writeText(managerScript);
    setCopiedMsg(true);
    setTimeout(() => setCopiedMsg(false), 2000);
  };

  const progressPct = Math.round((completedLessons.length / 3) * 100);

  const lessonsMeta: Array<{
    key: LessonKey;
    num: string;
    title: string;
    subtitle: string;
  }> = [
    {
      key: 'fin_aula1',
      num: 'Aula 1',
      title: 'O segredo que o banco não conta',
      subtitle: 'Juros futuros removidos por lei, últimas parcelas e poder do valor extra.',
    },
    {
      key: 'fin_aula2',
      num: 'Aula 2',
      title: 'Passo a passo no aplicativo do seu banco',
      subtitle: 'Amortizar prazo, guardar comprovante, roteiro de quitação e taxa do Banco Central.',
    },
    {
      key: 'fin_aula3',
      num: 'Aula 3',
      title: 'Plano para sair do financiamento antes',
      subtitle: 'Seu plano salvo, dinheiro extra, checklist mensal e armadilhas para evitar.',
    },
  ];

  // AULA 1
  if (activeLesson === 'fin_aula1') {
    const isDone = completedLessons.includes('fin_aula1');
    const blocks = [
      {
        icon: Scale,
        color: 'bg-[#DCEEFF] text-[#1479D1]',
        title: '1. O banco é obrigado por lei a retirar os juros futuros',
        text: 'Toda parcela de financiamento tem juros embutidos. Quando você antecipa parcelas, o banco é obrigado por lei (art. 52, § 2º, do CDC) a dar redução proporcional dos juros futuros — você paga só o valor real, sem juros.',
      },
      {
        icon: Clock,
        color: 'bg-emerald-50 text-[#159947]',
        title: '2. Antecipar as últimas parcelas é o que mais economiza',
        text: 'Nas últimas parcelas do contrato, o peso dos juros acumulados ao longo do tempo é muito maior. Por isso, pagar de trás para frente gera descontos surpreendentes em cada parcela antecipada.',
      },
      {
        icon: PiggyBank,
        color: 'bg-amber-50 text-[#D97706]',
        title: '3. Mesmo R$ 100 ou R$ 200 a mais por mês fazem estrago nos juros',
        text: 'Usados do jeito certo (sempre reduzindo o prazo), pequenos valores mensais extras cortam vários meses do financiamento e economizam milhares de reais ao final.',
      },
      {
        icon: Smartphone,
        color: 'bg-indigo-50 text-indigo-700',
        title: '4. Tudo feito pelo aplicativo do banco, no celular',
        text: 'Você não precisa ir à agência, enfrentar fila nem pagar intermediários: a antecipação é feita direto no aplicativo oficial do seu banco em poucos minutos.',
      },
    ];

    return (
      <div className="space-y-4 animate-fade-in">
        <button
          type="button"
          onClick={() => setActiveLesson(null)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B2A4A] px-2.5 py-1.5 -ml-2 rounded-xl hover:bg-white"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar ao módulo
        </button>

        <div>
          <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#DCEEFF] text-[#1479D1]">
            Aula 1 de 3
          </span>
          <h1 className="font-display font-extrabold text-xl text-[#0B2A4A] mt-1">
            O segredo que o banco não conta
          </h1>
        </div>

        <div className="space-y-3">
          {blocks.map((b) => {
            const Icon = b.icon;
            return (
              <div key={b.title} className="zm-card p-4 flex items-start gap-3.5">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${b.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display font-bold text-sm text-[#0B2A4A]">{b.title}</h2>
                  <p className="text-xs text-[#172B3A] mt-1 leading-relaxed">{b.text}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={() => void toggleLessonDone('fin_aula1')}
            className={`flex-1 min-h-[52px] rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition ${
              isDone ? 'bg-emerald-50 text-[#159947] border border-emerald-200' : 'zm-btn-primary'
            }`}
          >
            <CheckCircle2 className="w-5 h-5" />
            {isDone ? 'Aula 1 concluída' : 'Marcar Aula 1 como concluída'}
          </button>
          <button
            type="button"
            onClick={() => setActiveLesson('fin_aula2')}
            className="zm-btn-secondary px-4 text-sm"
          >
            Aula 2 →
          </button>
        </div>
      </div>
    );
  }

  // AULA 2
  if (activeLesson === 'fin_aula2') {
    const isDone = completedLessons.includes('fin_aula2');

    return (
      <div className="space-y-4 animate-fade-in">
        <button
          type="button"
          onClick={() => setActiveLesson(null)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B2A4A] px-2.5 py-1.5 -ml-2 rounded-xl hover:bg-white"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar ao módulo
        </button>

        <div>
          <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#DCEEFF] text-[#1479D1]">
            Aula 2 de 3
          </span>
          <h1 className="font-display font-extrabold text-xl text-[#0B2A4A] mt-1">
            Passo a passo no aplicativo do seu banco
          </h1>
        </div>

        <div className="zm-card p-4 space-y-3 text-xs text-[#172B3A]">
          <div className="space-y-1">
            <h2 className="font-display font-bold text-sm text-[#0B2A4A]">
              1. Encontre a opção de amortização no app do banco
            </h2>
            <p className="leading-relaxed">
              Abra o aplicativo do banco/financeira onde está o financiamento (ex.: Itaú, Santander, Bradesco, BV, Pan, Safra, Banco do Brasil, Caixa) e procure por <strong>“Amortização”</strong>, <strong>“Antecipação de parcelas”</strong> ou <strong>“Quitação antecipada”</strong>.
            </p>
          </div>
          <div className="pt-2.5 border-t border-[#E6EFF7] space-y-1">
            <h2 className="font-display font-bold text-sm text-[#0B2A4A]">
              2. Escolha REDUZIR O PRAZO (cortar meses)
            </h2>
            <p className="leading-relaxed">
              Sempre que o aplicativo oferecer escolher entre <em>reduzir o valor da parcela</em> ou <em>reduzir o prazo (antecipar as últimas parcelas)</em>, escolha <strong>reduzir o prazo</strong> — é a opção que mais corta juros.
            </p>
          </div>
          <div className="pt-2.5 border-t border-[#E6EFF7] space-y-1">
            <h2 className="font-display font-bold text-sm text-[#0B2A4A]">
              3. Confira o desconto e o novo prazo antes de pagar
            </h2>
            <p className="leading-relaxed">
              Informe o valor extra que vai pagar e verifique na tela exatamente quantas parcelas finais estão sendo quitadas e qual será a nova data final do contrato.
            </p>
          </div>
        </div>

        {/* Step 4: Save receipt photo locally */}
        <div className="zm-card p-4 space-y-3 bg-[#F7FBFF]">
          <h2 className="font-display font-bold text-sm text-[#0B2A4A]">
            4. Guarde o comprovante aqui no aplicativo
          </h2>
          <p className="text-xs text-[#5B7183]">
            Anexe a foto ou PDF do comprovante de antecipação (fica salvo apenas neste aparelho).
          </p>
          <label className="cursor-pointer w-full zm-btn-secondary !min-h-[46px] text-xs">
            <Upload className="w-4 h-4 text-[#1479D1]" />
            Anexar foto ou PDF do comprovante
            <input
              type="file"
              accept="image/*,application/pdf"
              className="hidden"
              onChange={handleUploadReceipt}
            />
          </label>

          {receipts.length > 0 && (
            <div className="space-y-2 pt-1">
              {receipts.map((att) => (
                <div
                  key={att.id}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-[#D6E4F0]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {att.mimeType.startsWith('image/') ? (
                      <img src={att.dataUrl} alt={att.name} className="w-10 h-10 rounded-lg object-cover shrink-0" />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-[#DCEEFF] flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5 text-[#1479D1]" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#0B2A4A] truncate">{att.name}</p>
                      <p className="text-[11px] text-[#5B7183]">
                        Salvo em {new Date(att.createdAt).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeleteReceipt(att.id)}
                    className="p-1.5 text-[#D92D20] hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Step 5: Negotiation script */}
        <div className="zm-card p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display font-bold text-sm text-[#0B2A4A]">
              5. Quitação à vista e mensagem para o gerente
            </h2>
            <button
              type="button"
              onClick={() => void handleCopyScript()}
              className="text-xs font-bold text-[#1479D1] inline-flex items-center gap-1 shrink-0"
            >
              {copiedMsg ? <Check className="w-3.5 h-3.5 text-[#159947]" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedMsg ? 'Copiado' : 'Copiar'}
            </button>
          </div>
          <p className="text-xs text-[#5B7183] leading-relaxed">
            Se quiser quitar tudo de uma vez ou comparar com portabilidade para outro banco, peça o boleto de quitação com desconto dos juros futuros e a taxa efetiva mensal:
          </p>
          <div className="p-3 rounded-xl bg-[#F7FBFF] border border-[#D6E4F0] text-xs text-[#172B3A] leading-relaxed">
            {managerScript}
          </div>
        </div>

        {/* Step 6: Banco Central rates */}
        <div className="zm-card p-4 space-y-2.5">
          <h2 className="font-display font-bold text-sm text-[#0B2A4A]">
            6. Compare sua taxa com a média do Banco Central
          </h2>
          <p className="text-xs text-[#172B3A] leading-relaxed">
            Confira no seu contrato a <strong>taxa efetiva mensal</strong> (CET/juros ao mês) e compare com a tabela oficial do Banco Central para financiamento de veículos. Se sua taxa estiver bem acima da média, vale cotar <strong>portabilidade de crédito</strong> em outro banco.
          </p>
          <ExternalOfficialLink
            href="https://www.bcb.gov.br/estatisticas/txjuros"
            label="Taxas de Juros — Banco Central do Brasil (oficial)"
            sublabel="Consulte as taxas médias praticadas por cada banco em aquisição de veículos."
          />
        </div>

        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={() => void toggleLessonDone('fin_aula2')}
            className={`flex-1 min-h-[52px] rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition ${
              isDone ? 'bg-emerald-50 text-[#159947] border border-emerald-200' : 'zm-btn-primary'
            }`}
          >
            <CheckCircle2 className="w-5 h-5" />
            {isDone ? 'Aula 2 concluída' : 'Marcar Aula 2 como concluída'}
          </button>
          <button
            type="button"
            onClick={() => setActiveLesson('fin_aula3')}
            className="zm-btn-secondary px-4 text-sm"
          >
            Aula 3 →
          </button>
        </div>
      </div>
    );
  }

  // AULA 3
  if (activeLesson === 'fin_aula3') {
    const isDone = completedLessons.includes('fin_aula3');

    return (
      <div className="space-y-4 animate-fade-in">
        <button
          type="button"
          onClick={() => setActiveLesson(null)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B2A4A] px-2.5 py-1.5 -ml-2 rounded-xl hover:bg-white"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar ao módulo
        </button>

        <div>
          <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#DCEEFF] text-[#1479D1]">
            Aula 3 de 3
          </span>
          <h1 className="font-display font-extrabold text-xl text-[#0B2A4A] mt-1">
            Plano para sair do financiamento antes
          </h1>
        </div>

        {/* 1. Saved Plan & Progress */}
        <div className="zm-card p-4 space-y-3 bg-[#F7FBFF]">
          <h2 className="font-display font-bold text-sm text-[#0B2A4A]">
            1. Seu plano salvo e progresso
          </h2>
          {savedPlan ? (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 rounded-xl bg-white border border-[#D6E4F0]">
                  <p className="text-[10px] text-[#5B7183]">Extra/mês</p>
                  <p className="font-display font-bold text-xs text-[#0B2A4A] mt-0.5">
                    R$ {savedPlan.extraMonthly}
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-[#D6E4F0]">
                  <p className="text-[10px] text-[#5B7183]">Meses cortados</p>
                  <p className="font-display font-bold text-xs text-[#1479D1] mt-0.5">
                    -{savedPlan.monthsCut} meses
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
                  <p className="text-[10px] text-[#159947]">Economia est.</p>
                  <p className="font-display font-bold text-xs text-[#159947] mt-0.5">
                    {formatBRL(savedPlan.estimatedSavings)}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#5B7183]">Parcelas já quitadas / antecipadas:</span>
                  <strong className="text-[#0B2A4A]">
                    {savedPlan.monthsCompleted} de {savedPlan.remainingMonths}
                  </strong>
                </div>
                <div className="h-2.5 rounded-full bg-[#DCEEFF] overflow-hidden">
                  <div
                    className="h-full bg-[#159947] rounded-full transition-all"
                    style={{
                      width: `${Math.min(100, Math.round((savedPlan.monthsCompleted / Math.max(1, savedPlan.remainingMonths)) * 100))}%`,
                    }}
                  />
                </div>
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => void handleIncrementProgress(-1)}
                    className="flex-1 py-2 rounded-xl bg-white border border-[#D6E4F0] text-xs font-bold text-[#0B2A4A]"
                  >
                    -1 parcela
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleIncrementProgress(1)}
                    className="flex-[2] py-2 rounded-xl bg-[#159947] text-white text-xs font-bold"
                  >
                    + Registrar 1 parcela paga/antecipada
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-xs text-[#5B7183] space-y-2">
              <p>Você ainda não salvou seu plano na calculadora da tela anterior.</p>
              <button
                type="button"
                onClick={() => setActiveLesson(null)}
                className="text-xs font-bold text-[#1479D1]"
              >
                Voltar para a calculadora e salvar meu plano →
              </button>
            </div>
          )}
        </div>

        {/* 2. Dinheiro extra */}
        <div className="zm-card p-4 space-y-1.5">
          <h2 className="font-display font-bold text-sm text-[#0B2A4A]">
            2. Use dinheiro extra para cortar vários meses de uma vez
          </h2>
          <p className="text-xs text-[#172B3A] leading-relaxed">
            Décimo terceiro, restituição do Imposto de Renda, bônus de trabalho ou venda de itens parados em casa viram várias parcelas finais quitadas de uma só vez com desconto forte de juros.
          </p>
        </div>

        {/* 3. Monthly Checklist */}
        <div className="zm-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-sm text-[#0B2A4A]">
              3. Checklist mensal de amortização
            </h2>
            <button
              type="button"
              onClick={() => void resetMonthlyChecklist()}
              className="text-[11px] font-semibold text-[#5B7183] inline-flex items-center gap-1 hover:text-[#1479D1]"
            >
              <RotateCcw className="w-3 h-3" /> Zerar mês
            </button>
          </div>
          <div className="space-y-2">
            {MONTHLY_CHECKLIST.map((item) => {
              const checked = monthlyChecked.includes(item.id);
              return (
                <label
                  key={item.id}
                  className={`flex items-start gap-2.5 p-2.5 rounded-xl border cursor-pointer text-xs ${
                    checked ? 'bg-emerald-50/70 border-emerald-200' : 'bg-white border-[#D6E4F0]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => void toggleMonthlyCheck(item.id)}
                    className="w-4 h-4 mt-0.5 accent-[#159947] shrink-0"
                  />
                  <span className={checked ? 'line-through text-[#5B7183]' : 'font-medium text-[#172B3A]'}>
                    {item.label}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        {/* 4. What NOT to do */}
        <div className="zm-card p-4 border-red-200 bg-red-50/50 space-y-2">
          <h2 className="font-display font-bold text-sm text-[#D92D20] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            4. O que NÃO fazer de jeito nenhum
          </h2>
          <ul className="text-xs text-red-950 space-y-1.5 list-disc pl-4 leading-relaxed">
            <li><strong>Não atrase a parcela normal</strong> para tentar juntar dinheiro de antecipação — multa e juros de atraso destroem toda a economia.</li>
            <li><strong>Não pegue empréstimo ou cheque especial</strong> para antecipar financiamento.</li>
            <li><strong>Não caia em promessas de “limpar financiamento” ou “quitação milagrosa”</strong> oferecidas por terceiros em redes sociais.</li>
          </ul>
        </div>

        <button
          type="button"
          onClick={() => void toggleLessonDone('fin_aula3')}
          className={`w-full min-h-[52px] rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition ${
            isDone ? 'bg-emerald-50 text-[#159947] border border-emerald-200' : 'zm-btn-primary'
          }`}
        >
          <CheckCircle2 className="w-5 h-5" />
          {isDone ? 'Aula 3 concluída' : 'Marcar Aula 3 como concluída'}
        </button>
      </div>
    );
  }

  // MAIN MODULE HOME
  return (
    <div className="space-y-4 animate-fade-in">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B2A4A] px-2.5 py-1.5 -ml-2 rounded-xl hover:bg-white"
      >
        <ArrowLeft className="w-4 h-4" />
        Início
      </button>

      {/* Hero Header */}
      <div className="zm-card p-5 bg-gradient-to-br from-[#0B2A4A] via-[#133E73] to-[#1479D1] text-white border-0 shadow-md">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-200">
          <TrendingDown className="w-3.5 h-3.5" />
          Amortização Inteligente
        </span>
        <h1 className="font-display font-extrabold text-2xl mt-1 leading-tight">
          Redução de Financiamento em Casa
        </h1>
        <p className="text-xs text-sky-100/95 mt-1.5 leading-relaxed">
          Quite seu carro ou moto meses antes, direto do celular.
        </p>

        <div className="mt-4 pt-3 border-t border-white/15">
          <div className="flex items-center justify-between text-xs">
            <span className="text-sky-100">Seu progresso no módulo</span>
            <span className="font-bold text-emerald-300">{completedLessons.length} de 3 aulas ({progressPct}%)</span>
          </div>
          <div className="mt-1.5 h-2 rounded-full bg-white/20 overflow-hidden">
            <div
              className="h-full bg-emerald-400 rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Amortization Calculator */}
      <div className="zm-card p-4 space-y-3.5">
        <h2 className="font-display font-bold text-sm text-[#0B2A4A] flex items-center gap-2">
          <Calculator className="w-4 h-4 text-[#1479D1]" />
          Calculadora de amortização
        </h2>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="zm-label text-xs">Valor da parcela (R$)</label>
            <input
              type="text"
              inputMode="numeric"
              value={installmentStr}
              onChange={(e) => setInstallmentStr(formatCurrencyInput(e.target.value))}
              className="zm-input text-sm font-semibold !min-h-[46px]"
            />
          </div>
          <div>
            <label className="zm-label text-xs">Parcelas que faltam</label>
            <input
              type="number"
              min={1}
              max={120}
              value={remainingMonths}
              onChange={(e) => setRemainingMonths(e.target.value)}
              className="zm-input text-sm font-semibold !min-h-[46px]"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="zm-label text-xs">Valor extra por mês (R$)</label>
            <input
              type="text"
              inputMode="numeric"
              value={extraStr}
              onChange={(e) => setExtraStr(formatCurrencyInput(e.target.value))}
              className="zm-input text-sm font-semibold !min-h-[46px]"
            />
          </div>
          <div>
            <label className="zm-label text-xs">Taxa estimada (% ao mês)</label>
            <input
              type="text"
              inputMode="decimal"
              value={rateStr}
              onChange={(e) => setRateStr(e.target.value)}
              className="zm-input text-sm font-semibold !min-h-[46px]"
            />
          </div>
        </div>

        {/* Simulation Result */}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <div className="p-3.5 rounded-2xl bg-[#EEF6FF] border border-[#B8DAFA] text-center">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#1479D1]">
              Meses cortados
            </span>
            <p className="font-display font-extrabold text-xl text-[#0B2A4A] mt-0.5">
              -{sim.monthsCut} {sim.monthsCut === 1 ? 'mês' : 'meses'}
            </p>
            <p className="text-[11px] text-[#5B7183] mt-0.5">
              De {numMonths} para {sim.newMonths} meses
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#159947]">
              Economia em juros
            </span>
            <p className="font-display font-extrabold text-xl text-[#159947] mt-0.5">
              {formatBRL(sim.interestSaved)}
            </p>
            <p className="text-[11px] text-[#5B7183] mt-0.5">
              Estimativa no prazo
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void handleSavePlan()}
          className="w-full zm-btn-secondary !min-h-[46px] text-xs"
        >
          <Save className="w-4 h-4 text-[#1479D1]" />
          Salvar como meu plano na Aula 3
        </button>

        {planSavedToast && (
          <p className="text-xs font-semibold text-[#159947] flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            Plano salvo! Acompanhe seu progresso na Aula 3.
          </p>
        )}
      </div>

      {/* 3 Lessons List */}
      <div className="space-y-2.5">
        <h2 className="font-display font-bold text-base text-[#0B2A4A] px-0.5 flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[#1479D1]" />
          As 3 aulas do módulo
        </h2>
        {lessonsMeta.map((l) => {
          const done = completedLessons.includes(l.key);
          return (
            <button
              key={l.key}
              type="button"
              onClick={() => {
                setActiveLesson(l.key);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full zm-card p-4 text-left hover:border-[#1479D1] transition flex items-center gap-3.5"
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 font-display font-extrabold text-xs ${
                  done ? 'bg-[#159947] text-white' : 'bg-[#DCEEFF] text-[#1479D1]'
                }`}
              >
                {done ? <CheckCircle2 className="w-5 h-5" /> : l.num.replace('Aula ', '0')}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#1479D1]">
                    {l.num}
                  </span>
                  {done && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-[#159947]">
                      Concluída
                    </span>
                  )}
                </div>
                <p className="font-display font-bold text-sm text-[#0B2A4A] mt-0.5">{l.title}</p>
                <p className="text-xs text-[#5B7183] mt-0.5">{l.subtitle}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-[#5B7183] shrink-0" />
            </button>
          );
        })}
      </div>

      {/* Mandatory Notices */}
      <div className="p-3.5 rounded-2xl bg-white/90 border border-[#D6E4F0] space-y-1.5 text-xs text-[#5B7183]">
        <p className="font-bold text-[#0B2A4A] flex items-center gap-1.5">
          <AlertCircle className="w-4 h-4 text-[#1479D1]" />
          Avisos importantes
        </p>
        <p>
          • A economia depende da taxa do contrato, do prazo que falta e do valor antecipado; a calculadora mostra a estimativa com os números informados por você.
        </p>
        <p>
          • A antecipação é feita diretamente no banco onde está o financiamento; o módulo ensina o caminho e não movimenta dinheiro de ninguém.
        </p>
      </div>
    </div>
  );
};
