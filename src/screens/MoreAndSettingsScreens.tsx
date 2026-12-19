import React, { useState } from 'react';
import {
  ArrowLeft,
  Users,
  Car,
  Gift,
  HardDriveDownload,
  Shield,
  Mail,
  FileText,
  Info,
  ChevronRight,
  Trash2,
  Download,
  Upload,
  Lock,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import type { ActiveScreen, AppSettings, Person, Vehicle } from '../types';
import { dbService, type FullBackupPayload } from '../db/database';
import { createBackupJson, isEncryptedBackup, parseBackupJson } from '../utils/crypto';
import { maskCpfCnpjDisplay, maskRenavamDisplay } from '../utils/validators';
import { createSupportMailto, SUPPORT_EMAIL } from '../utils/defaults';

// MAIS HUB
export const MoreHubScreen: React.FC<{
  peopleCount: number;
  vehiclesCount: number;
  onNavigate: (screen: ActiveScreen) => void;
}> = ({ peopleCount, vehiclesCount, onNavigate }) => {
  const items: Array<{
    title: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
    target: ActiveScreen;
  }> = [
    {
      title: 'Pessoas e veículos salvos',
      subtitle: `${peopleCount} pessoa(s) • ${vehiclesCount} veículo(s) cadastrados no aparelho`,
      icon: Users,
      target: { kind: 'pessoas_veiculos' },
    },
    {
      title: 'Bônus do Protocolo',
      subtitle: 'Despachante Digital, Mestre do Trânsito e Economia Blindada',
      icon: Gift,
      target: { kind: 'bonus_hub' },
    },
    {
      title: 'Backup dos dados',
      subtitle: 'Exportar e importar seus casos com proteção opcional por senha',
      icon: HardDriveDownload,
      target: { kind: 'backup' },
    },
    {
      title: 'Privacidade e exclusão local',
      subtitle: 'Como seus dados ficam no aparelho e opção de apagar tudo',
      icon: Shield,
      target: { kind: 'privacidade' },
    },
    {
      title: 'Suporte por e-mail',
      subtitle: SUPPORT_EMAIL,
      icon: Mail,
      target: { kind: 'suporte' },
    },
    {
      title: 'Termos de uso',
      subtitle: 'Limites legais, transparência e responsabilidade',
      icon: FileText,
      target: { kind: 'termos' },
    },
    {
      title: 'Sobre o Protocolo Zero Multas',
      subtitle: 'Versão 1.0 • PWA offline-first',
      icon: Info,
      target: { kind: 'sobre' },
    },
  ];

  return (
    <div className="space-y-4 animate-fade-in">
      <div>
        <h1 className="font-display font-extrabold text-xl text-[#0B2A4A]">Mais</h1>
        <p className="text-xs text-[#5B7183] mt-0.5">
          Cadastros locais, bônus, backup, privacidade e suporte por e-mail.
        </p>
      </div>

      <div className="space-y-2.5">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.title}
              type="button"
              onClick={() => onNavigate(item.target)}
              className="w-full zm-card p-4 text-left hover:border-[#1479D1] transition flex items-center gap-3.5"
            >
              <div className="w-10 h-10 rounded-xl bg-[#EEF6FF] text-[#1479D1] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-display font-bold text-sm text-[#0B2A4A]">{item.title}</div>
                <div className="text-xs text-[#5B7183] truncate mt-0.5">{item.subtitle}</div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#5B7183] shrink-0" />
            </button>
          );
        })}
      </div>
    </div>
  );
};

// PESSOAS E VEÍCULOS SALVOS
export const PeopleVehiclesScreen: React.FC<{
  people: Person[];
  vehicles: Vehicle[];
  onRefresh: () => Promise<void>;
  onBack: () => void;
}> = ({ people, vehicles, onRefresh, onBack }) => {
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

      <h1 className="font-display font-extrabold text-xl text-[#0B2A4A]">
        Pessoas e veículos salvos
      </h1>

      <div className="zm-card p-4 space-y-3">
        <h2 className="font-display font-bold text-sm text-[#0B2A4A] flex items-center gap-2">
          <Users className="w-4 h-4 text-[#1479D1]" />
          Pessoas salvas ({people.length})
        </h2>
        {people.length === 0 ? (
          <p className="text-xs text-[#5B7183]">
            Nenhuma pessoa salva ainda. Você pode optar por salvar durante a etapa 5 de uma Nova Análise.
          </p>
        ) : (
          <div className="space-y-2">
            {people.map((p) => (
              <div
                key={p.id}
                className="p-3 rounded-xl bg-[#F7FBFF] border border-[#D6E4F0] flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#0B2A4A] truncate">{p.name}</p>
                  <p className="text-xs text-[#5B7183]">
                    {maskCpfCnpjDisplay(p.cpfCnpj)} {p.city ? `• ${p.city}/${p.uf}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    if (window.confirm(`Excluir ${p.name} da lista local?`)) {
                      await dbService.deletePerson(p.id);
                      await onRefresh();
                    }
                  }}
                  className="p-2 text-[#D92D20] hover:bg-red-50 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="zm-card p-4 space-y-3">
        <h2 className="font-display font-bold text-sm text-[#0B2A4A] flex items-center gap-2">
          <Car className="w-4 h-4 text-[#1479D1]" />
          Veículos salvos ({vehicles.length})
        </h2>
        {vehicles.length === 0 ? (
          <p className="text-xs text-[#5B7183]">
            Nenhum veículo salvo ainda. Você pode optar por salvar durante a etapa 5 de uma Nova Análise.
          </p>
        ) : (
          <div className="space-y-2">
            {vehicles.map((v) => (
              <div
                key={v.id}
                className="p-3 rounded-xl bg-[#F7FBFF] border border-[#D6E4F0] flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#0B2A4A]">
                    {v.plate} {v.brandModel ? `• ${v.brandModel}` : ''}
                  </p>
                  <p className="text-xs text-[#5B7183]">
                    Renavam: {maskRenavamDisplay(v.renavam)} {v.color ? `• ${v.color}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    if (window.confirm(`Excluir veículo ${v.plate} da lista local?`)) {
                      await dbService.deleteVehicle(v.id);
                      await onRefresh();
                    }
                  }}
                  className="p-2 text-[#D92D20] hover:bg-red-50 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// BACKUP DOS DADOS
export const BackupScreen: React.FC<{
  settings: AppSettings;
  onSaveSettings: (s: AppSettings) => Promise<void>;
  onRefreshAll: () => Promise<void>;
  onBack: () => void;
}> = ({ settings, onSaveSettings, onRefreshAll, onBack }) => {
  const [exportPassword, setExportPassword] = useState('');
  const [importPassword, setImportPassword] = useState('');
  const [pendingRawJson, setPendingRawJson] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleExport = async () => {
    try {
      const payload = await dbService.exportAll();
      const jsonStr = await createBackupJson(payload, exportPassword);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const dateTag = new Date().toISOString().slice(0, 10);
      a.download = `backup-zero-multas-${dateTag}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 4000);

      await onSaveSettings({ ...settings, lastBackupAt: new Date().toISOString() });
      setStatusMsg({
        type: 'ok',
        text: exportPassword.trim()
          ? 'Backup criptografado com senha exportado com sucesso!'
          : 'Backup JSON exportado! Guarde em local seguro (contém dados pessoais).',
      });
    } catch {
      setStatusMsg({ type: 'err', text: 'Não foi possível exportar o backup.' });
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const raw = String(reader.result || '');
      if (isEncryptedBackup(raw)) {
        setPendingRawJson(raw);
        setStatusMsg({ type: 'ok', text: 'Backup criptografado detectado. Digite a senha abaixo para importar.' });
      } else {
        await finishImport(raw);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const finishImport = async (raw: string, pwd?: string) => {
    try {
      const data = (await parseBackupJson(raw, pwd)) as Partial<FullBackupPayload>;
      await dbService.importAll(data);
      await onRefreshAll();
      setPendingRawJson(null);
      setImportPassword('');
      setStatusMsg({ type: 'ok', text: 'Backup restaurado com sucesso neste aparelho!' });
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Erro ao importar backup.',
      });
    }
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

      <div>
        <h1 className="font-display font-extrabold text-xl text-[#0B2A4A]">Backup dos dados</h1>
        <p className="text-xs text-[#5B7183] mt-1">
          Como tudo fica salvo somente no seu aparelho, faça backup antes de trocar de celular ou limpar o navegador.
        </p>
      </div>

      {statusMsg && (
        <div
          className={`p-3.5 rounded-2xl border text-xs font-semibold flex items-start gap-2 ${
            statusMsg.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-[#159947]'
              : 'bg-red-50 border-red-200 text-[#D92D20]'
          }`}
        >
          {statusMsg.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Export */}
      <div className="zm-card p-4 space-y-3">
        <h2 className="font-display font-bold text-sm text-[#0B2A4A] flex items-center gap-2">
          <Download className="w-4 h-4 text-[#1479D1]" />
          Exportar backup
        </h2>
        <p className="text-xs text-[#5B7183]">
          Opcionalmente, defina uma senha para criptografar o arquivo JSON (AES-256). Sem senha, o arquivo conterá seus dados em texto — guarde em local privado.
        </p>
        <div>
          <label className="zm-label text-xs flex items-center gap-1">
            <Lock className="w-3.5 h-3.5 text-[#1479D1]" />
            Senha de proteção (opcional, recomendada)
          </label>
          <input
            type="password"
            placeholder="Deixe vazio para JSON simples ou crie uma senha"
            value={exportPassword}
            onChange={(e) => setExportPassword(e.target.value)}
            className="zm-input text-sm !min-h-[44px]"
          />
        </div>
        <button type="button" onClick={() => void handleExport()} className="w-full zm-btn-primary text-sm">
          <Download className="w-4 h-4" />
          Baixar arquivo de backup
        </button>
        {settings.lastBackupAt && (
          <p className="text-[11px] text-[#5B7183] text-center">
            Último backup feito em {new Date(settings.lastBackupAt).toLocaleString('pt-BR')}
          </p>
        )}
      </div>

      {/* Import */}
      <div className="zm-card p-4 space-y-3">
        <h2 className="font-display font-bold text-sm text-[#0B2A4A] flex items-center gap-2">
          <Upload className="w-4 h-4 text-[#1479D1]" />
          Importar backup
        </h2>
        <label className="cursor-pointer w-full zm-btn-secondary text-sm">
          <Upload className="w-4 h-4" />
          Escolher arquivo .json de backup
          <input type="file" accept="application/json,.json" className="hidden" onChange={handleFileSelect} />
        </label>

        {pendingRawJson && (
          <div className="space-y-2 pt-2 border-t border-[#E6EFF7]">
            <label className="zm-label text-xs">Digite a senha do backup criptografado</label>
            <input
              type="password"
              value={importPassword}
              onChange={(e) => setImportPassword(e.target.value)}
              className="zm-input text-sm !min-h-[44px]"
            />
            <button
              type="button"
              onClick={() => void finishImport(pendingRawJson, importPassword)}
              className="w-full zm-btn-primary text-sm !min-h-[44px]"
            >
              Descriptografar e restaurar
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// PRIVACIDADE E EXCLUSÃO LOCAL
export const PrivacyScreen: React.FC<{
  onCleared: () => Promise<void>;
  onBack: () => void;
}> = ({ onCleared, onBack }) => {
  const [confirmText, setConfirmText] = useState('');

  const handleWipe = async () => {
    if (confirmText.trim().toUpperCase() !== 'APAGAR') {
      alert('Digite APAGAR para confirmar a exclusão total dos dados locais.');
      return;
    }
    await dbService.clearAllData();
    await onCleared();
    setConfirmText('');
    alert('Todos os dados locais deste aparelho foram excluídos.');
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

      <h1 className="font-display font-extrabold text-xl text-[#0B2A4A]">
        Privacidade e dados locais
      </h1>

      <div className="zm-card p-4 space-y-3 text-xs text-[#172B3A] leading-relaxed">
        <p>
          <strong>Armazenamento 100% local (IndexedDB):</strong> Todas as pessoas, veículos, multas, fotos, PDFs gerados e protocolos ficam salvos apenas no navegador deste aparelho.
        </p>
        <p>
          <strong>Zero rastreamento de dados pessoais:</strong> Não enviamos CPF, placa, foto ou documentos para servidores externos nem para ferramentas de analytics. Nenhum dado pessoal aparece na URL.
        </p>
        <p>
          <strong>Cuidado com o aparelho:</strong> Se você perder o celular, desinstalar o navegador ou limpar os dados do site sem fazer backup antes, seus casos salvos serão apagados permanentemente.
        </p>
      </div>

      <div className="zm-card p-4 border-red-200 bg-red-50/40 space-y-3">
        <h2 className="font-display font-bold text-sm text-[#D92D20]">
          Excluir todos os dados locais
        </h2>
        <p className="text-xs text-[#172B3A]">
          Esta ação apaga permanentemente todos os casos, pessoas, veículos, fotos e lembretes salvos neste aparelho. Digite <strong>APAGAR</strong> abaixo para confirmar:
        </p>
        <input
          type="text"
          placeholder="Digite APAGAR"
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
          className="zm-input text-sm !min-h-[44px]"
        />
        <button
          type="button"
          onClick={() => void handleWipe()}
          className="w-full min-h-[48px] rounded-2xl bg-[#D92D20] text-white font-bold text-sm hover:bg-red-700"
        >
          Apagar todos os meus dados deste aparelho
        </button>
      </div>
    </div>
  );
};

// SUPORTE POR E-MAIL (SEM WHATSAPP)
export const SupportScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    await navigator.clipboard.writeText(SUPPORT_EMAIL);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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

      <div className="zm-card p-5 space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-[#DCEEFF] text-[#1479D1] flex items-center justify-center">
          <Mail className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-display font-extrabold text-xl text-[#0B2A4A]">
            Suporte por e-mail
          </h1>
          <p className="text-sm text-[#5B7183] mt-1 leading-relaxed">
            Nosso atendimento oficial é realizado exclusivamente por e-mail. Toque no botão abaixo para abrir seu aplicativo de e-mail e enviar sua mensagem diretamente para nossa equipe.
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#F7FBFF] border border-[#D6E4F0] flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="text-[11px] font-semibold text-[#5B7183] block">E-mail oficial de suporte</span>
            <span className="font-display font-bold text-sm text-[#0B2A4A] break-all">
              {SUPPORT_EMAIL}
            </span>
          </div>
          <button
            type="button"
            onClick={() => void handleCopyEmail()}
            className="px-3 py-2 rounded-xl bg-white border border-[#D6E4F0] text-xs font-bold text-[#1479D1] shrink-0"
          >
            {copied ? 'Copiado!' : 'Copiar'}
          </button>
        </div>

        <a
          href={createSupportMailto()}
          className="w-full zm-btn-primary text-base no-underline"
        >
          <Mail className="w-5 h-5" />
          Escrever e-mail para o suporte
        </a>

        <p className="text-xs text-[#5B7183] leading-relaxed">
          <strong>Dica de segurança:</strong> Não envie CPF, senha do gov.br ou fotos de documentos pessoais no primeiro e-mail. Descreva sua dúvida sobre o uso do aplicativo que retornaremos por e-mail.
        </p>
      </div>
    </div>
  );
};

// TERMOS DE USO & SOBRE
export const TermsOrAboutScreen: React.FC<{
  mode: 'termos' | 'sobre';
  onBack: () => void;
}> = ({ mode, onBack }) => (
  <div className="space-y-4 animate-fade-in">
    <button
      type="button"
      onClick={onBack}
      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B2A4A] px-2.5 py-1.5 -ml-2 rounded-xl hover:bg-white"
    >
      <ArrowLeft className="w-4 h-4" />
      Voltar
    </button>

    {mode === 'termos' ? (
      <div className="zm-card p-5 space-y-3 text-xs text-[#172B3A] leading-relaxed">
        <h1 className="font-display font-extrabold text-xl text-[#0B2A4A]">Termos de uso</h1>
        <p>
          1. <strong>Finalidade informativa e organizacional:</strong> O Protocolo Zero Multas auxilia na organização de dados, na checagem guiada de inconsistências formais e na geração de minutas editáveis de defesa/recurso administrativo em PDF.
        </p>
        <p>
          2. <strong>Sem promessa de resultado:</strong> O aplicativo não promete anulação de multas, não exibe percentuais falsos de êxito e não substitui a análise jurídica individualizada por advogado em casos complexos, processos de suspensão/cassação ou ações judiciais.
        </p>
        <p>
          3. <strong>Sem protocolo automático:</strong> O aplicativo não acessa sistemas do DETRAN/SENATRAN nem protocola documentos automaticamente. Conferir a data limite impressa na notificação, revisar o texto, assinar e protocolar no órgão autuador é responsabilidade do usuário.
        </p>
        <p>
          4. <strong>Veracidade dos fatos:</strong> O usuário é integralmente responsável pela veracidade das informações e provas inseridas no documento. Nunca indique condutor falso nem declare fatos inverídicos.
        </p>
      </div>
    ) : (
      <div className="zm-card p-5 space-y-3 text-xs text-[#172B3A] leading-relaxed">
        <h1 className="font-display font-extrabold text-xl text-[#0B2A4A]">
          Sobre o Protocolo Zero Multas
        </h1>
        <p>
          <strong>Versão:</strong> 1.0 (PWA Mobile-First Offline)
        </p>
        <p>
          O Protocolo Zero Multas foi projetado para transformar a análise e a elaboração de defesas e recursos de trânsito em um fluxo claro, acessível e confiável para qualquer motorista — sem termos jurídicos sem explicação e sem armazenar seus documentos pessoais em servidores externos.
        </p>
        <p>
          <strong>Referências centrais:</strong> Código de Trânsito Brasileiro (CTB, especialmente arts. 257, 267, 280, 281, 281-A, 282, 284, 285, 286 e 288) e Resoluções CONTRAN nº 900/2022 e nº 918/2022.
        </p>
        <p>
          <strong>Suporte oficial:</strong>{' '}
          <a href={createSupportMailto()} className="text-[#1479D1] font-semibold underline">
            {SUPPORT_EMAIL}
          </a>
        </p>
      </div>
    )}
  </div>
);
