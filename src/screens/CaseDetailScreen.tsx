import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Edit3,
  FileText,
  Download,
  Send,
  Trash2,
  AlertTriangle,
  Copy,
  CheckCircle2,
} from 'lucide-react';
import type { AttachmentRecord, CaseRecord, CaseStatus, GeneratedDocument } from '../types';
import { dbService } from '../db/database';
import { DeadlineBadge } from '../components/BrandLogo';
import { formatCivilDateBR, getDeadlineInfo } from '../utils/dates';
import { PHASE_LABELS, STATUS_LABELS } from '../utils/defaults';
import { maskCpfCnpjDisplay, maskRenavamDisplay } from '../utils/validators';
import { buildPetitionPdf, downloadPdfBytes } from '../engine/pdfGenerator';

interface CaseDetailScreenProps {
  record: CaseRecord;
  onBack: () => void;
  onUpdateCase: (updated: CaseRecord) => Promise<void>;
  onEditWizard: (caseId: string, step: number) => void;
  onOpenProtocol: (caseId: string) => void;
  onDuplicate: (caseId: string) => Promise<void>;
  onDelete: (caseId: string) => Promise<void>;
}

export const CaseDetailScreen: React.FC<CaseDetailScreenProps> = ({
  record,
  onBack,
  onUpdateCase,
  onEditWizard,
  onOpenProtocol,
  onDuplicate,
  onDelete,
}) => {
  const [docs, setDocs] = useState<GeneratedDocument[]>([]);
  const [atts, setAtts] = useState<AttachmentRecord[]>([]);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      dbService.listDocumentsByCase(record.id),
      dbService.listAttachmentsByCase(record.id),
    ]).then(([d, a]) => {
      setDocs(d);
      setAtts(a);
    });
  }, [record.id]);

  const deadlineInfo = getDeadlineInfo(record.fine.deadlineDate);

  const handleRedownload = async (doc: GeneratedDocument) => {
    setDownloadingId(doc.id);
    try {
      const bytes = await buildPetitionPdf({
        text: doc.text,
        aitNumber: record.fine.aitNumber,
        title: doc.title,
        signatureDataUrl: doc.signatureDataUrl,
      });
      const slug = (record.fine.aitNumber || 'sem-ait').replace(/[^a-zA-Z0-9-]/g, '');
      downloadPdfBytes(bytes, `Defesa_AIT_${slug}_v${doc.version}.pdf`);
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B2A4A] px-2.5 py-1.5 -ml-2 rounded-xl hover:bg-white"
        >
          <ArrowLeft className="w-4 h-4" />
          Meus casos
        </button>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => void onDuplicate(record.id)}
            className="p-2 rounded-xl bg-white border border-[#D6E4F0] text-[#0B2A4A]"
            title="Duplicar caso"
          >
            <Copy className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Excluir este caso e todos os documentos dele?')) {
                void onDelete(record.id);
              }
            }}
            className="p-2 rounded-xl bg-red-50 border border-red-200 text-[#D92D20]"
            title="Excluir caso"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Card */}
      <div className="zm-card p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#1479D1]">
              {PHASE_LABELS[record.phase]}
            </span>
            <h1 className="font-display font-extrabold text-xl text-[#0B2A4A]">
              {record.vehicleSnapshot.plate || 'Sem placa'} • AIT {record.fine.aitNumber || 'não informado'}
            </h1>
            <p className="text-xs text-[#5B7183] mt-0.5">
              {record.fine.organName || 'Órgão não informado'}
            </p>
          </div>
          <DeadlineBadge info={deadlineInfo} />
        </div>

        <p className="text-sm text-[#172B3A] bg-[#F7FBFF] p-3 rounded-xl border border-[#E4EFFA]">
          {record.fine.description || 'Sem descrição da infração cadastrada.'}
        </p>

        {/* Status switcher */}
        <div>
          <label className="zm-label text-xs">Status atual do caso</label>
          <select
            value={record.status}
            onChange={(e) =>
              void onUpdateCase({
                ...record,
                status: e.target.value as CaseStatus,
                updatedAt: new Date().toISOString(),
              })
            }
            className="zm-input text-sm !min-h-[44px]"
          >
            {(Object.keys(STATUS_LABELS) as CaseStatus[]).map((st) => (
              <option key={st} value={st}>
                {STATUS_LABELS[st]}
              </option>
            ))}
          </select>
        </div>

        {record.dataEditedAfterDocument && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
            <span>
              Dados foram editados após o último PDF. Gere uma nova versão para manter a defesa atualizada.
            </span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={() => onEditWizard(record.id, 4)}
            className="zm-btn-outline !min-h-[46px] text-xs"
          >
            <Edit3 className="w-4 h-4" />
            Editar dados
          </button>
          <button
            type="button"
            onClick={() => onEditWizard(record.id, 9)}
            className="zm-btn-primary !min-h-[46px] text-xs"
          >
            <FileText className="w-4 h-4" />
            Gerar / Nova versão
          </button>
        </div>
      </div>

      {/* Summary Details */}
      <div className="zm-card p-4 space-y-2 text-xs text-[#172B3A]">
        <h2 className="font-display font-bold text-sm text-[#0B2A4A]">Resumo do cadastro</h2>
        <p><strong>Requerente:</strong> {record.personSnapshot.name || 'Não informado'} ({maskCpfCnpjDisplay(record.personSnapshot.cpfCnpj)})</p>
        <p><strong>Veículo:</strong> {record.vehicleSnapshot.brandModel || 'Não informado'} • Renavam {maskRenavamDisplay(record.vehicleSnapshot.renavam)}</p>
        <p><strong>Data da infração:</strong> {formatCivilDateBR(record.fine.infractionDate)} {record.fine.infractionTime}</p>
        <p><strong>Data limite impressa:</strong> {formatCivilDateBR(record.fine.deadlineDate)}</p>
        <p><strong>Local:</strong> {[record.fine.location, record.fine.infractionCity, record.fine.infractionUf].filter(Boolean).join(', ') || 'Não informado'}</p>
      </div>

      {/* Protocol Info */}
      <div className="zm-card p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-sm text-[#0B2A4A] flex items-center gap-1.5">
            <Send className="w-4 h-4 text-[#1479D1]" />
            Protocolo
          </h2>
          <button
            type="button"
            onClick={() => onOpenProtocol(record.id)}
            className="text-xs font-bold text-[#1479D1]"
          >
            Onde protocolar
          </button>
        </div>
        {record.protocol.protocolNumber ? (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 space-y-1">
            <p className="font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#159947]" />
              Protocolo nº {record.protocol.protocolNumber}
            </p>
            <p>Data: {formatCivilDateBR(record.protocol.protocolDate)} • Canal: {record.protocol.channelUsed || 'Não informado'}</p>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 text-xs text-[#5B7183]">
            <span>Nenhum número de protocolo registrado ainda.</span>
            <button
              type="button"
              onClick={() => onEditWizard(record.id, 10)}
              className="px-3 py-1.5 rounded-xl bg-[#DCEEFF] text-[#0B2A4A] font-bold shrink-0"
            >
              Registrar
            </button>
          </div>
        )}
      </div>

      {/* Documents History */}
      <div className="zm-card p-4 space-y-2.5">
        <h2 className="font-display font-bold text-sm text-[#0B2A4A]">
          Versões geradas ({docs.length})
        </h2>
        {docs.length === 0 ? (
          <p className="text-xs text-[#5B7183]">Nenhum PDF gerado ainda para este caso.</p>
        ) : (
          <div className="space-y-2">
            {docs.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#F7FBFF] border border-[#D6E4F0]"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#0B2A4A]">
                    Versão {doc.version} • Estrutura {doc.variationIndex + 1}
                  </p>
                  <p className="text-[11px] text-[#5B7183] truncate">
                    {doc.title} • {new Date(doc.createdAt).toLocaleDateString('pt-BR')}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={downloadingId === doc.id}
                  onClick={() => void handleRedownload(doc)}
                  className="px-3 py-2 rounded-xl bg-[#1479D1] text-white text-xs font-bold inline-flex items-center gap-1 shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  PDF
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Attachments */}
      {atts.length > 0 && (
        <div className="zm-card p-4 space-y-2">
          <h2 className="font-display font-bold text-sm text-[#0B2A4A]">
            Anexos locais ({atts.length})
          </h2>
          <div className="space-y-1.5">
            {atts.map((a) => (
              <div key={a.id} className="text-xs p-2.5 rounded-xl bg-[#F7FBFF] border border-[#D6E4F0] flex items-center justify-between">
                <span className="truncate font-medium text-[#0B2A4A]">{a.name}</span>
                <span className="text-[11px] text-[#5B7183] ml-2 shrink-0">{a.kind.replace(/_/g, ' ')}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
