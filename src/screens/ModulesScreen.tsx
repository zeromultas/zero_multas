import React, { useState } from 'react';
import {
  ArrowLeft,
  ShieldCheck,
  Award,
  UserCheck,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  BellPlus,
} from 'lucide-react';
import type { CasePhase, ReminderRecord } from '../types';
import { ExternalOfficialLink } from '../components/BrandLogo';
import { generateId } from '../utils/validators';
import { formatCivilDateBR } from '../utils/dates';

export const PpdStrategyScreen: React.FC<{
  onBack: () => void;
  onStartPpdCase: (phase: CasePhase) => void;
}> = ({ onBack, onStartPpdCase }) => {
  const [nature, setNature] = useState<'leve' | 'media' | 'media_reinc' | 'grave' | 'gravissima' | ''>('');
  const [whoDrove, setWhoDrove] = useState<'eu' | 'outro' | ''>('');
  const [inAutuacao, setInAutuacao] = useState<'sim' | 'nao' | ''>('');

  const riskHigh = nature === 'grave' || nature === 'gravissima' || nature === 'media_reinc';

  return (
    <div className="space-y-4 animate-fade-in">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B2A4A] px-2.5 py-1.5 -ml-2 rounded-xl hover:bg-white"
      >
        <ArrowLeft className="w-4 h-4" />
        Voltar
      </button>

      <div className="zm-card p-5 bg-gradient-to-br from-[#0B2A4A] to-[#159947] text-white border-0">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-200">
          <ShieldCheck className="w-4 h-4" />
          Estratégia da PPD
        </span>
        <h1 className="font-display font-extrabold text-xl mt-1">
          Proteja sua Permissão Para Dirigir
        </h1>
        <p className="text-xs text-emerald-50/90 mt-1.5 leading-relaxed">
          Nos 12 meses de PPD (art. 148, § 3º, do CTB), você não pode ter infração <strong>grave</strong>, <strong>gravíssima</strong> nem ser <strong>reincidente em infração média</strong>.
        </p>
      </div>

      {/* Quick Diagnostic */}
      <div className="zm-card p-4 space-y-3.5">
        <h2 className="font-display font-bold text-sm text-[#0B2A4A]">
          Avaliação rápida da sua situação na PPD
        </h2>

        <div>
          <label className="zm-label text-xs">1. Qual é a natureza da infração?</label>
          <select
            value={nature}
            onChange={(e) => setNature(e.target.value as typeof nature)}
            className="zm-input text-sm !min-h-[44px]"
          >
            <option value="">Selecione...</option>
            <option value="leve">Leve (3 pontos)</option>
            <option value="media">Média — primeira média na PPD (4 pontos)</option>
            <option value="media_reinc">Média — já tive outra média na PPD (reincidência)</option>
            <option value="grave">Grave (5 pontos)</option>
            <option value="gravissima">Gravíssima (7 pontos)</option>
          </select>
        </div>

        <div>
          <label className="zm-label text-xs">2. Quem realmente estava dirigindo?</label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setWhoDrove('eu')}
              className={`py-2.5 rounded-xl text-xs font-semibold border ${
                whoDrove === 'eu' ? 'bg-[#1479D1] text-white border-[#1479D1]' : 'bg-white text-[#0B2A4A] border-[#D6E4F0]'
              }`}
            >
              Era eu mesmo
            </button>
            <button
              type="button"
              onClick={() => setWhoDrove('outro')}
              className={`py-2.5 rounded-xl text-xs font-semibold border ${
                whoDrove === 'outro' ? 'bg-[#1479D1] text-white border-[#1479D1]' : 'bg-white text-[#0B2A4A] border-[#D6E4F0]'
              }`}
            >
              Outra pessoa dirigia
            </button>
          </div>
        </div>

        <div>
          <label className="zm-label text-xs">3. Ainda está dentro do prazo da Notificação da Autuação?</label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setInAutuacao('sim')}
              className={`py-2.5 rounded-xl text-xs font-semibold border ${
                inAutuacao === 'sim' ? 'bg-[#1479D1] text-white border-[#1479D1]' : 'bg-white text-[#0B2A4A] border-[#D6E4F0]'
              }`}
            >
              Sim, ainda está no prazo
            </button>
            <button
              type="button"
              onClick={() => setInAutuacao('nao')}
              className={`py-2.5 rounded-xl text-xs font-semibold border ${
                inAutuacao === 'nao' ? 'bg-[#1479D1] text-white border-[#1479D1]' : 'bg-white text-[#0B2A4A] border-[#D6E4F0]'
              }`}
            >
              Não / Já veio penalidade
            </button>
          </div>
        </div>

        {nature && (
          <div
            className={`p-3.5 rounded-2xl border text-xs space-y-1.5 ${
              riskHigh ? 'bg-red-50 border-red-200 text-red-950' : 'bg-emerald-50 border-emerald-200 text-emerald-950'
            }`}
          >
            <p className="font-bold">
              {riskHigh
                ? 'Atenção máxima: esta infração coloca a CNH definitiva em risco.'
                : 'Risco menor isoladamente: infração leve ou uma única média não impede a CNH definitiva por si só, mas evite novas médias.'}
            </p>
            {whoDrove === 'outro' && inAutuacao === 'sim' && (
              <p>
                <strong>Caminho prioritário:</strong> Faça imediatamente a <strong>Indicação do Real Condutor</strong> (somente se outra pessoa realmente dirigia) pela CDT ou formulário do órgão antes da data limite.
              </p>
            )}
            {whoDrove === 'eu' && (
              <p>
                <strong>Caminho recomendado:</strong> Analise a notificação no Scanner de Nulidades para verificar inconsistências formais reais, prazos e provas, e protocole sua defesa tempestivamente.
              </p>
            )}
          </div>
        )}
      </div>

      <div className="zm-card p-4 space-y-2.5">
        <h2 className="font-display font-bold text-sm text-[#0B2A4A]">Checklist da PPD</h2>
        <ul className="space-y-2 text-xs text-[#172B3A]">
          {[
            'Conferir a data limite impressa na notificação hoje mesmo',
            'Se outra pessoa dirigia: indicar o real condutor no prazo (nunca inventar condutor)',
            'Checar erros formais no Scanner de Nulidades (expedição > 30 dias, placa, local, equipamento)',
            'Reunir CNH/PPD, CRLV, notificação e provas antes de protocolar',
            'Se já existir processo de cassação/indeferimento da CNH definitiva: procurar advogado especialista',
          ].map((item) => (
            <li key={item} className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#159947] shrink-0 mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <button
        type="button"
        onClick={() => onStartPpdCase('ppd_suspensao')}
        className="w-full zm-btn-primary"
      >
        <span>Analisar multa da PPD agora</span>
        <ArrowRight className="w-5 h-5" />
      </button>
    </div>
  );
};

export const PointsShieldScreen: React.FC<{
  reminders: ReminderRecord[];
  onAddReminder: (r: ReminderRecord) => Promise<void>;
  onToggleReminder: (r: ReminderRecord) => Promise<void>;
  onBack: () => void;
  onStartAnalysis: () => void;
}> = ({ reminders, onAddReminder, onToggleReminder, onBack, onStartAnalysis }) => {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');

  const handleSaveReminder = async () => {
    if (!title.trim() || !date) return;
    await onAddReminder({
      id: generateId('rem'),
      type: 'prazo_multa',
      title: title.trim(),
      date,
      completed: false,
      createdAt: new Date().toISOString(),
    });
    setTitle('');
    setDate('');
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B2A4A] px-2.5 py-1.5 -ml-2 rounded-xl hover:bg-white"
      >
        <ArrowLeft className="w-4 h-4" />
        Voltar
      </button>

      <div className="zm-card p-5 bg-gradient-to-br from-[#0B2A4A] to-[#D97706] text-white border-0">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-200">
          <Award className="w-4 h-4" />
          Blindagem de Pontos
        </span>
        <h1 className="font-display font-extrabold text-xl mt-1">
          Controle real de pontos, prazos e clonagem
        </h1>
        <p className="text-xs text-amber-50/90 mt-1.5 leading-relaxed">
          Entenda a diferença entre transferir pontos e cancelar multa, como cadastrar Principal Condutor e o que fazer em suspeita de placa clonada.
        </p>
      </div>

      {/* Key truths */}
      <div className="zm-card p-4 space-y-3 text-xs text-[#172B3A]">
        <h2 className="font-display font-bold text-sm text-[#0B2A4A]">
          Diferença que quase ninguém explica direito
        </h2>
        <div className="p-3 rounded-xl bg-[#EEF6FF] border border-[#C6E1FA]">
          <p className="font-bold text-[#0B2A4A]">Indicar condutor ≠ Apagar o valor da multa</p>
          <p className="mt-1 leading-relaxed">
            A Indicação do Real Condutor transfere apenas os <strong>pontos</strong> para quem realmente dirigia. O valor financeiro continua vinculado ao veículo, salvo se a multa também for anulada por defesa/recurso.
          </p>
        </div>
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
          <p className="font-bold text-amber-950">Principal Condutor na CDT</p>
          <p className="mt-1 leading-relaxed text-amber-900">
            Se outra pessoa usa seu carro no dia a dia (filho, cônjuge, funcionário), cadastre-a como <strong>Principal Condutor</strong> na Carteira Digital de Trânsito (CDT) antes de qualquer multa — assim a pontuação já vai direto para quem dirige habitualmente.
          </p>
        </div>
      </div>

      {/* Cloned Plate Guide */}
      <div className="zm-card p-4 space-y-2.5">
        <h2 className="font-display font-bold text-sm text-[#D92D20] flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          Suspeita de placa clonada (veículo dublê)
        </h2>
        <p className="text-xs text-[#5B7183]">
          Se chegou multa de um lugar onde seu carro nunca esteve ou com veículo diferente na foto:
        </p>
        <ol className="text-xs text-[#172B3A] space-y-1.5 list-decimal pl-4 leading-relaxed">
          <li>Peça a foto em alta resolução da autuação e compare retrovisores, adesivos, rodas e modelo.</li>
          <li>Reúna provas de onde seu carro estava naquele dia e hora (estacionamento, pedágio, câmera, trabalho, notas).</li>
          <li>Registre Boletim de Ocorrência (B.O.) na Polícia Civil.</li>
          <li>Protocole defesa/recurso no órgão autuador e abra processo de suspeita de clonagem no DETRAN do seu estado.</li>
        </ol>
      </div>

      {/* Local Deadline Reminders */}
      <div className="zm-card p-4 space-y-3">
        <h2 className="font-display font-bold text-sm text-[#0B2A4A] flex items-center gap-2">
          <BellPlus className="w-4 h-4 text-[#1479D1]" />
          Lembretes locais de vencimento
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <input
            type="text"
            placeholder="Ex.: Prazo indicação AIT 1234"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="zm-input text-xs !min-h-[44px] sm:col-span-2"
          />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="zm-input text-xs !min-h-[44px]"
          />
        </div>
        <button
          type="button"
          onClick={() => void handleSaveReminder()}
          className="w-full zm-btn-secondary !min-h-[44px] text-xs"
        >
          Salvar lembrete neste aparelho
        </button>

        {reminders.length > 0 && (
          <div className="space-y-1.5 pt-2 border-t border-[#E6EFF7]">
            {reminders.map((r) => (
              <label
                key={r.id}
                className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#F7FBFF] border border-[#D6E4F0] text-xs cursor-pointer"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <input
                    type="checkbox"
                    checked={r.completed}
                    onChange={() => void onToggleReminder({ ...r, completed: !r.completed })}
                    className="w-4 h-4 accent-[#1479D1]"
                  />
                  <span className={r.completed ? 'line-through text-[#5B7183]' : 'font-semibold text-[#0B2A4A]'}>
                    {r.title}
                  </span>
                </div>
                <span className="text-[11px] text-[#5B7183] shrink-0">{formatCivilDateBR(r.date)}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      <button type="button" onClick={onStartAnalysis} className="w-full zm-btn-primary">
        Analisar uma multa agora
      </button>
    </div>
  );
};

export const IndicarCondutorScreen: React.FC<{
  onBack: () => void;
  onStartAnalysis: () => void;
}> = ({ onBack, onStartAnalysis }) => (
  <div className="space-y-4 animate-fade-in">
    <button
      type="button"
      onClick={onBack}
      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B2A4A] px-2.5 py-1.5 -ml-2 rounded-xl hover:bg-white"
    >
      <ArrowLeft className="w-4 h-4" />
      Voltar
    </button>

    <div>
      <h1 className="font-display font-extrabold text-xl text-[#0B2A4A] flex items-center gap-2">
        <UserCheck className="w-5 h-5 text-[#1479D1]" />
        Como indicar o real condutor
      </h1>
      <p className="text-sm text-[#5B7183] mt-1">
        Quando outra pessoa realmente dirigia o veículo no momento da autuação, você pode transferir a pontuação dentro do prazo da Notificação da Autuação.
      </p>
    </div>

    <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950 flex items-start gap-2">
      <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
      <p>
        <strong>Aviso legal:</strong> Indique somente quem realmente estava na direção. Declarar condutor falso é crime previsto no art. 299 do Código Penal.
      </p>
    </div>

    <div className="zm-card p-4 space-y-2.5 text-xs text-[#172B3A]">
      <h2 className="font-display font-bold text-sm text-[#0B2A4A]">Passo a passo rápido</h2>
      <ol className="list-decimal pl-4 space-y-2 leading-relaxed">
        <li>Confira a <strong>data limite impressa na Notificação da Autuação</strong>.</li>
        <li>Verifique no aplicativo <strong>Carteira Digital de Trânsito (CDT)</strong> ou no Portal SENATRAN se a indicação online está liberada para este órgão — é o jeito mais rápido (o condutor aceita direto no app dele).</li>
        <li>Se o órgão não usar a indicação online pela CDT, preencha o formulário que vem na própria notificação, colha a assinatura do proprietário e do condutor real e anexe cópia das CNHs no site do órgão autuador.</li>
        <li>Guarde o comprovante/protocolo da indicação.</li>
      </ol>
    </div>

    <ExternalOfficialLink
      href="https://portalservicos.senatran.serpro.gov.br/"
      label="Portal de Serviços da SENATRAN"
      sublabel="Acesse para indicar o real condutor online (quando o órgão autuador participar)."
    />

    <button type="button" onClick={onStartAnalysis} className="w-full zm-btn-primary">
      Também quero analisar se a multa tem erro formal
    </button>
  </div>
);
