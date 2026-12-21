import React, { useState } from 'react';
import {
  ArrowLeft,
  Percent,
  Calculator,
  CheckCircle2,
  ChevronRight,
  Banknote,
  ShieldCheck,
  Receipt,
  Car,
  Sparkles,
  Calendar,
  BellPlus,
  PiggyBank,
  AlertCircle,
  MapPin,
  BookOpen,
} from 'lucide-react';
import type { AppSettings, ReminderRecord } from '../types';
import {
  ANNUAL_IPVA_CHECKLIST,
  FEATURED_IPVA_UFS,
  getIpvaStateInfo,
} from '../data/ipvaData';
import { ExternalOfficialLink } from '../components/BrandLogo';
import { BRAZIL_UFS, formatCurrencyInput, generateId, onlyDigits } from '../utils/validators';

interface IpvaMenorScreenProps {
  settings: AppSettings;
  onSaveSettings: (s: AppSettings) => Promise<void>;
  onAddReminder: (r: ReminderRecord) => Promise<void>;
  onBack: () => void;
  onStartNewAnalysis: () => void;
}

type LessonKey = 'aula1' | 'aula2' | 'aula3';

export const IpvaMenorScreen: React.FC<IpvaMenorScreenProps> = ({
  settings,
  onSaveSettings,
  onAddReminder,
  onBack,
  onStartNewAnalysis,
}) => {
  const selectedUf = settings.ipvaSelectedUf || 'SP';
  const completedLessons = settings.ipvaCompletedLessons || [];
  const checkedAnnual = settings.ipvaAnnualChecklist || [];

  const [activeLesson, setActiveLesson] = useState<LessonKey | null>(null);
  const [ipvaInput, setIpvaInput] = useState('2.000,00');
  const [plateDigit, setPlateDigit] = useState('1');
  const [reminderDate, setReminderDate] = useState('');
  const [reminderSaved, setReminderSaved] = useState(false);

  const stateInfo = getIpvaStateInfo(selectedUf);

  const numericIpva = Number(onlyDigits(ipvaInput)) / 100 || 0;
  const formatBRL = (val: number) =>
    val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  const handleSelectUf = async (uf: string) => {
    await onSaveSettings({ ...settings, ipvaSelectedUf: uf });
  };

  const toggleLessonDone = async (key: LessonKey) => {
    const exists = completedLessons.includes(key);
    const next = exists
      ? completedLessons.filter((k) => k !== key)
      : [...completedLessons, key];
    await onSaveSettings({ ...settings, ipvaCompletedLessons: next });
  };

  const toggleAnnualItem = async (id: string) => {
    const exists = checkedAnnual.includes(id);
    const next = exists
      ? checkedAnnual.filter((k) => k !== id)
      : [...checkedAnnual, id];
    await onSaveSettings({ ...settings, ipvaAnnualChecklist: next });
  };

  const handleCreateIpvaReminder = async () => {
    const year = new Date().getFullYear() + 1;
    const targetDate = reminderDate || `${year}-${stateInfo.calendarMonth}-10`;
    await onAddReminder({
      id: generateId('rem'),
      type: 'ipva',
      title: `IPVA ${selectedUf} (placa final ${plateDigit}) — conferir cota única e descontos`,
      date: targetDate,
      completed: false,
      createdAt: new Date().toISOString(),
    });
    setReminderSaved(true);
    setTimeout(() => setReminderSaved(false), 3500);
  };

  const lessonsMeta: Array<{
    key: LessonKey;
    num: string;
    title: string;
    subtitle: string;
  }> = [
    {
      key: 'aula1',
      num: 'Aula 1',
      title: 'Os descontos que quase ninguém combina',
      subtitle: 'Cota única, bom motorista, nota fiscal e isenções por perfil.',
    },
    {
      key: 'aula2',
      num: 'Aula 2',
      title: `Passo a passo em ${stateInfo.stateName} (${selectedUf})`,
      subtitle: 'SEFAZ oficial, guia com desconto, créditos de nota e calendário.',
    },
    {
      key: 'aula3',
      num: 'Aula 3',
      title: 'Não perca o desconto no ano que vem',
      subtitle: 'Proteção contra multas, caixinha do IPVA e checklist anual.',
    },
  ];

  const progressPct = Math.round((completedLessons.length / 3) * 100);

  // SUB-VIEWS: AULA 1, AULA 2, AULA 3
  if (activeLesson === 'aula1') {
    const isDone = completedLessons.includes('aula1');
    const blocks = [
      {
        icon: Banknote,
        color: 'bg-emerald-50 text-[#159947]',
        title: '1. Desconto de pagamento à vista (cota única)',
        text: 'A maioria dos estados dá de 5% a 15% para quem paga tudo de uma vez no início do ano. Quem parcela perde esse desconto inteiro.',
      },
      {
        icon: ShieldCheck,
        color: 'bg-[#DCEEFF] text-[#1479D1]',
        title: '2. Desconto de bom motorista',
        text: 'Vários estados premiam quem não tem multa no período, com desconto progressivo que pode chegar a 15% ou mais. É aqui que anular a multa também protege o IPVA do ano seguinte.',
      },
      {
        icon: Receipt,
        color: 'bg-indigo-50 text-indigo-700',
        title: '3. Programa de nota fiscal do estado',
        text: 'Estados com programa de créditos (Nota Fiscal Paulista, Nota Paraná, Nota Fiscal Gaúcha e similares) permitem abater créditos acumulados no IPVA — em alguns casos até 50% ou mais do valor.',
      },
      {
        icon: Car,
        color: 'bg-amber-50 text-[#D97706]',
        title: '4. Isenções e reduções por perfil',
        text: 'Veículo antigo (idade mínima varia por estado), pessoa com deficiência (PCD), taxista, motorista de aplicativo em estados com incentivo, ou veículo elétrico/híbrido.',
      },
      {
        icon: Sparkles,
        color: 'bg-emerald-100 text-[#159947]',
        title: '5. A soma das frentes leva à faixa de 20% a 40%',
        text: 'O segredo não é um desconto isolado: é combinar cota única à vista + bom motorista (quando houver no estado) + créditos de nota fiscal no mesmo exercício.',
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
          Voltar ao módulo IPVA Menor
        </button>

        <div>
          <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#DCEEFF] text-[#1479D1]">
            Aula 1 de 3
          </span>
          <h1 className="font-display font-extrabold text-xl text-[#0B2A4A] mt-1">
            Os descontos que quase ninguém combina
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
            onClick={() => void toggleLessonDone('aula1')}
            className={`flex-1 min-h-[52px] rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition ${
              isDone
                ? 'bg-emerald-50 text-[#159947] border border-emerald-200'
                : 'zm-btn-primary'
            }`}
          >
            <CheckCircle2 className="w-5 h-5" />
            {isDone ? 'Aula 1 concluída' : 'Marcar Aula 1 como concluída'}
          </button>
          <button
            type="button"
            onClick={() => setActiveLesson('aula2')}
            className="zm-btn-secondary px-4 text-sm"
          >
            Aula 2 →
          </button>
        </div>
      </div>
    );
  }

  if (activeLesson === 'aula2') {
    const isDone = completedLessons.includes('aula2');

    return (
      <div className="space-y-4 animate-fade-in">
        <button
          type="button"
          onClick={() => setActiveLesson(null)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B2A4A] px-2.5 py-1.5 -ml-2 rounded-xl hover:bg-white"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar ao módulo IPVA Menor
        </button>

        <div>
          <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#DCEEFF] text-[#1479D1]">
            Aula 2 de 3 • {stateInfo.stateName} ({selectedUf})
          </span>
          <h1 className="font-display font-extrabold text-xl text-[#0B2A4A] mt-1">
            Passo a passo no seu estado
          </h1>
        </div>

        {/* Quick UF selector right inside lesson 2 */}
        <div className="zm-card p-3.5 space-y-2">
          <label className="zm-label text-xs flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#1479D1]" />
            Trocar estado (UF):
          </label>
          <select
            value={selectedUf}
            onChange={(e) => void handleSelectUf(e.target.value)}
            className="zm-input text-sm !min-h-[44px]"
          >
            {BRAZIL_UFS.map((u) => (
              <option key={u} value={u}>
                {u} — {getIpvaStateInfo(u).stateName}
              </option>
            ))}
          </select>
        </div>

        {/* Step 1: SEFAZ */}
        <div className="zm-card p-4 space-y-2.5">
          <h2 className="font-display font-bold text-sm text-[#0B2A4A]">
            1. Onde consultar o valor e o calendário oficial
          </h2>
          <p className="text-xs text-[#172B3A] leading-relaxed">
            Consulte sempre direto no portal oficial da Secretaria da Fazenda de <strong>{stateInfo.stateName}</strong> (nunca em links patrocinados ou recebidos por SMS/WhatsApp).
          </p>
          <ExternalOfficialLink
            href={stateInfo.sefazUrl}
            label={stateInfo.sefazName}
            sublabel="Consultar valor venal, alíquota, descontos e emitir guia oficial."
          />
        </div>

        {/* Step 2: Cota única */}
        <div className="zm-card p-4 space-y-1.5">
          <h2 className="font-display font-bold text-sm text-[#0B2A4A]">
            2. Como emitir a guia com desconto de cota única
          </h2>
          <p className="text-xs text-[#172B3A] leading-relaxed">
            <strong>Regra em {selectedUf}:</strong> {stateInfo.cashDiscount}
          </p>
          <p className="text-xs text-[#5B7183] leading-relaxed">
            Ao acessar o portal com o Renavam e a placa, selecione <strong>Cota Única / Pagamento à Vista</strong> antes do primeiro vencimento para o desconto já sair aplicado na guia.
          </p>
        </div>

        {/* Step 3: Bom motorista */}
        <div className="zm-card p-4 space-y-2">
          <h2 className="font-display font-bold text-sm text-[#0B2A4A]">
            3. Desconto de Bom Motorista e verificação de multas
          </h2>
          <p className="text-xs text-[#172B3A] leading-relaxed">
            {stateInfo.goodDriverDiscount}
          </p>
          <p className="text-xs text-[#5B7183] leading-relaxed">
            Se o desconto de bom motorista não apareceu no seu estado, confira no portal da SEFAZ/DETRAN se há alguma multa registrada no período — recorrer dentro do prazo pode proteger o benefício do próximo ciclo.
          </p>
          <p className="text-[11px] font-semibold text-[#1479D1]">
            Isenção por idade em {selectedUf}: {stateInfo.exemptionAge}.
          </p>
        </div>

        {/* Step 4: Nota fiscal */}
        <div className="zm-card p-4 space-y-1.5">
          <h2 className="font-display font-bold text-sm text-[#0B2A4A]">
            4. Créditos de Nota Fiscal ({stateInfo.invoiceProgramName})
          </h2>
          <p className="text-xs text-[#172B3A] leading-relaxed">
            {stateInfo.invoiceProgramHowTo}
          </p>
        </div>

        {/* Step 5: Calendário por final de placa + Lembrete */}
        <div className="zm-card p-4 space-y-3 bg-[#F7FBFF]">
          <h2 className="font-display font-bold text-sm text-[#0B2A4A] flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#1479D1]" />
            5. Calendário por final de placa e lembrete no celular
          </h2>
          <p className="text-xs text-[#172B3A] leading-relaxed">
            {stateInfo.plateCalendarHint}
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="zm-label text-xs">Final da placa</label>
              <select
                value={plateDigit}
                onChange={(e) => setPlateDigit(e.target.value)}
                className="zm-input text-sm !min-h-[44px]"
              >
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((d) => (
                  <option key={d} value={d}>Final {d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="zm-label text-xs">Data do lembrete</label>
              <input
                type="date"
                value={reminderDate}
                onChange={(e) => setReminderDate(e.target.value)}
                className="zm-input text-sm !min-h-[44px]"
              />
            </div>
          </div>
          <button
            type="button"
            onClick={() => void handleCreateIpvaReminder()}
            className="w-full zm-btn-secondary !min-h-[46px] text-xs"
          >
            <BellPlus className="w-4 h-4 text-[#1479D1]" />
            Criar lembrete do IPVA no celular
          </button>
          {reminderSaved && (
            <p className="text-xs font-semibold text-[#159947] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              Lembrete salvo! Você pode acompanhá-lo também em Blindagem de Pontos e Mestre do Trânsito.
            </p>
          )}
        </div>

        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={() => void toggleLessonDone('aula2')}
            className={`flex-1 min-h-[52px] rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition ${
              isDone
                ? 'bg-emerald-50 text-[#159947] border border-emerald-200'
                : 'zm-btn-primary'
            }`}
          >
            <CheckCircle2 className="w-5 h-5" />
            {isDone ? 'Aula 2 concluída' : 'Marcar Aula 2 como concluída'}
          </button>
          <button
            type="button"
            onClick={() => setActiveLesson('aula3')}
            className="zm-btn-secondary px-4 text-sm"
          >
            Aula 3 →
          </button>
        </div>
      </div>
    );
  }

  if (activeLesson === 'aula3') {
    const isDone = completedLessons.includes('aula3');

    return (
      <div className="space-y-4 animate-fade-in">
        <button
          type="button"
          onClick={() => setActiveLesson(null)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B2A4A] px-2.5 py-1.5 -ml-2 rounded-xl hover:bg-white"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar ao módulo IPVA Menor
        </button>

        <div>
          <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#DCEEFF] text-[#1479D1]">
            Aula 3 de 3
          </span>
          <h1 className="font-display font-extrabold text-xl text-[#0B2A4A] mt-1">
            Não perca o desconto no ano que vem
          </h1>
        </div>

        <div className="space-y-3">
          <div className="zm-card p-4 flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-[#D92D20] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-sm text-[#0B2A4A]">
                1. Multa nova pode derrubar o desconto de bom motorista
              </h2>
              <p className="text-xs text-[#172B3A] mt-1 leading-relaxed">
                Em estados com programa de Bom Motorista, uma única infração definitiva pode zerar ou reduzir seu desconto no ano seguinte. Analisar e recorrer dentro do prazo protege os dois bolsos: o da multa e o do IPVA.
              </p>
              <button
                type="button"
                onClick={onStartNewAnalysis}
                className="mt-2 text-xs font-bold text-[#1479D1]"
              >
                Analisar uma multa agora no Scanner →
              </button>
            </div>
          </div>

          <div className="zm-card p-4 flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-sm text-[#0B2A4A]">
                2. Peça CPF na nota em toda compra durante o ano
              </h2>
              <p className="text-xs text-[#172B3A] mt-1 leading-relaxed">
                Supermercado, farmácia, padaria e combustível somam créditos ou bilhetes sem você gastar 1 real a mais. Comece hoje para chegar no período de resgate (outubro/novembro) com saldo pronto para abater no IPVA.
              </p>
            </div>
          </div>

          <div className="zm-card p-4 flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#159947] flex items-center justify-center shrink-0">
              <PiggyBank className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-sm text-[#0B2A4A]">
                3. Monte a caixinha do IPVA mês a mês
              </h2>
              <p className="text-xs text-[#172B3A] mt-1 leading-relaxed">
                Divida o valor estimado do seu IPVA por 12 e guarde numa caixinha separada todo mês. Assim, em janeiro você paga à vista em cota única sem apertar o orçamento e garante o desconto máximo todos os anos.
              </p>
            </div>
          </div>
        </div>

        {/* Interactive Annual Checklist */}
        <div className="zm-card p-4 space-y-3 bg-[#F7FBFF]">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-sm text-[#0B2A4A]">
              4. Checklist anual do IPVA Menor
            </h2>
            <span className="text-xs font-bold text-[#159947]">
              {checkedAnnual.length}/{ANNUAL_IPVA_CHECKLIST.length}
            </span>
          </div>
          <div className="space-y-2">
            {ANNUAL_IPVA_CHECKLIST.map((item) => {
              const checked = checkedAnnual.includes(item.id);
              return (
                <label
                  key={item.id}
                  className={`flex items-start gap-2.5 p-2.5 rounded-xl border cursor-pointer transition text-xs ${
                    checked
                      ? 'bg-emerald-50/70 border-emerald-200 text-[#0B2A4A]'
                      : 'bg-white border-[#D6E4F0] text-[#172B3A]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => void toggleAnnualItem(item.id)}
                    className="w-4 h-4 mt-0.5 accent-[#159947] shrink-0"
                  />
                  <span className={checked ? 'line-through text-[#5B7183]' : 'font-medium'}>
                    {item.label}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => void toggleLessonDone('aula3')}
          className={`w-full min-h-[52px] rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition ${
            isDone
              ? 'bg-emerald-50 text-[#159947] border border-emerald-200'
              : 'zm-btn-primary'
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
      <div className="zm-card p-5 bg-gradient-to-br from-[#0B2A4A] via-[#0F4A84] to-[#159947] text-white border-0 shadow-md">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-200">
          <Percent className="w-3.5 h-3.5" />
          IPVA Menor Todo Ano
        </span>
        <h1 className="font-display font-extrabold text-2xl mt-1 leading-tight">
          IPVA 20% a 40% Menor
        </h1>
        <p className="text-xs text-sky-100/95 mt-1.5 leading-relaxed">
          Combine os descontos que já são seus por direito e pague menos todo ano.
        </p>

        {/* Progress bar */}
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

      {/* State (UF) Selector */}
      <div className="zm-card p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display font-bold text-sm text-[#0B2A4A] flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-[#1479D1]" />
            Escolha o seu estado (UF)
          </h2>
          <span className="text-[11px] font-semibold text-[#1479D1] bg-[#EEF6FF] px-2.5 py-0.5 rounded-full">
            {stateInfo.stateName}
          </span>
        </div>

        {/* Quick pills for top 8 states */}
        <div className="flex flex-wrap gap-1.5">
          {FEATURED_IPVA_UFS.map((u) => {
            const active = selectedUf === u;
            return (
              <button
                key={u}
                type="button"
                onClick={() => void handleSelectUf(u)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                  active
                    ? 'bg-[#1479D1] text-white border-[#1479D1]'
                    : 'bg-[#F7FBFF] text-[#0B2A4A] border-[#D6E4F0] hover:border-[#1479D1]'
                }`}
              >
                {u}
              </button>
            );
          })}
        </div>

        <select
          value={selectedUf}
          onChange={(e) => void handleSelectUf(e.target.value)}
          className="zm-input text-sm !min-h-[44px]"
        >
          {BRAZIL_UFS.map((u) => (
            <option key={u} value={u}>
              {u} — {getIpvaStateInfo(u).stateName}
            </option>
          ))}
        </select>

        <div className="p-3 rounded-xl bg-[#F7FBFF] border border-[#DCEEFF] text-xs text-[#172B3A] space-y-1">
          <p><strong>Cota única ({selectedUf}):</strong> {stateInfo.cashDiscount}</p>
          <p><strong>Nota fiscal ({selectedUf}):</strong> {stateInfo.invoiceProgramName}</p>
          <p><strong>Isenção por idade:</strong> {stateInfo.exemptionAge}</p>
        </div>
      </div>

      {/* Savings Calculator */}
      <div className="zm-card p-4 space-y-3">
        <h2 className="font-display font-bold text-sm text-[#0B2A4A] flex items-center gap-2">
          <Calculator className="w-4 h-4 text-[#159947]" />
          Calculadora de economia no seu IPVA
        </h2>
        <div>
          <label className="zm-label text-xs">Digite o valor aproximado do seu IPVA (R$)</label>
          <input
            type="text"
            inputMode="numeric"
            placeholder="2.000,00"
            value={ipvaInput}
            onChange={(e) => setIpvaInput(formatCurrencyInput(e.target.value))}
            className="zm-input font-display font-bold text-lg"
          />
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[20, 30, 40].map((pct) => {
            const saved = numericIpva * (pct / 100);
            const finalVal = Math.max(0, numericIpva - saved);
            return (
              <div
                key={pct}
                className={`p-3 rounded-2xl border text-center ${
                  pct === 40
                    ? 'bg-emerald-50 border-emerald-300'
                    : 'bg-[#F7FBFF] border-[#D6E4F0]'
                }`}
              >
                <span className="inline-block text-[11px] font-extrabold text-[#159947]">
                  -{pct}%
                </span>
                <p className="font-display font-extrabold text-sm text-[#0B2A4A] mt-0.5">
                  {formatBRL(saved)}
                </p>
                <p className="text-[10px] text-[#5B7183] mt-0.5">
                  de economia
                </p>
                <p className="text-[10px] font-semibold text-[#1479D1] mt-1">
                  Paga {formatBRL(finalVal)}
                </p>
              </div>
            );
          })}
        </div>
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
          • Os percentuais variam por estado e por perfil do motorista; o aplicativo mostra os valores de referência do estado escolhido e o link oficial da SEFAZ para conferência.
        </p>
        <p>
          • O desconto de bom motorista depende de não ter multa no período que o estado define.
        </p>
      </div>
    </div>
  );
};
