import React, { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  FolderOpen,
  Copy,
  Trash2,
  FilePlus,
  Edit3,
  HardDriveDownload,
} from 'lucide-react';
import type { CaseRecord, CaseStatus } from '../types';
import { DeadlineBadge } from '../components/BrandLogo';
import { formatCivilDateBR, getDeadlineInfo } from '../utils/dates';
import { PHASE_LABELS, STATUS_LABELS } from '../utils/defaults';

interface CasesScreenProps {
  cases: CaseRecord[];
  onStartNew: () => void;
  onOpenDetail: (caseId: string) => void;
  onEditCase: (caseId: string, step?: number) => void;
  onDuplicateCase: (caseId: string) => Promise<void>;
  onDeleteCase: (caseId: string) => Promise<void>;
  onOpenBackup: () => void;
}

const STATUS_FILTERS: Array<{ id: 'todos' | CaseStatus; label: string }> = [
  { id: 'todos', label: 'Todos' },
  { id: 'rascunho', label: 'Rascunho' },
  { id: 'aguardando_protocolo', label: 'Aguardando protocolo' },
  { id: 'protocolado', label: 'Protocolado' },
  { id: 'aguardando_decisao', label: 'Aguardando decisão' },
  { id: 'deferido', label: 'Deferido' },
  { id: 'indeferido', label: 'Indeferido' },
  { id: 'encerrado', label: 'Encerrado' },
];

export const CasesScreen: React.FC<CasesScreenProps> = ({
  cases,
  onStartNew,
  onOpenDetail,
  onEditCase,
  onDuplicateCase,
  onDeleteCase,
  onOpenBackup,
}) => {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'todos' | CaseStatus>('todos');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return cases.filter((c) => {
      if (statusFilter !== 'todos' && c.status !== statusFilter) return false;
      if (!q) return true;
      const haystack = [
        c.vehicleSnapshot.plate,
        c.fine.aitNumber,
        c.personSnapshot.name,
        c.fine.organName,
        c.fine.description,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [cases, query, statusFilter]);

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="font-display font-extrabold text-xl text-[#0B2A4A]">Meus casos</h1>
          <p className="text-xs text-[#5B7183]">
            Histórico local de multas, defesas, prazos e protocolos.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenBackup}
          className="px-3 py-2 rounded-xl bg-white border border-[#D6E4F0] text-xs font-semibold text-[#0B2A4A] inline-flex items-center gap-1.5 hover:border-[#1479D1]"
        >
          <HardDriveDownload className="w-4 h-4 text-[#1479D1]" />
          Backup
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#5B7183] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          placeholder="Buscar por placa, AIT, nome ou órgão..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="zm-input pl-10 text-sm"
        />
      </div>

      {/* Status filter pills */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4">
        {STATUS_FILTERS.map((f) => {
          const active = statusFilter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setStatusFilter(f.id)}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap border transition ${
                active
                  ? 'bg-[#1479D1] text-white border-[#1479D1]'
                  : 'bg-white text-[#5B7183] border-[#D6E4F0] hover:text-[#0B2A4A]'
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {/* Empty state */}
      {filtered.length === 0 ? (
        <div className="zm-card p-6 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#EEF6FF] text-[#1479D1] flex items-center justify-center mx-auto">
            <FolderOpen className="w-6 h-6" />
          </div>
          <div>
            <p className="font-display font-bold text-base text-[#0B2A4A]">
              {cases.length === 0 ? 'Nenhum caso salvo ainda' : 'Nenhum caso encontrado'}
            </p>
            <p className="text-xs text-[#5B7183] mt-1">
              {cases.length === 0
                ? 'Comece sua primeira análise guiada para cadastrar uma multa e gerar sua defesa.'
                : 'Tente limpar a busca ou escolher outro filtro de status.'}
            </p>
          </div>
          <button type="button" onClick={onStartNew} className="zm-btn-primary text-sm w-full">
            <Plus className="w-4 h-4" />
            Começar nova análise
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((c) => {
            const deadlineInfo = getDeadlineInfo(c.fine.deadlineDate);
            return (
              <div key={c.id} className="zm-card p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-display font-extrabold text-base text-[#0B2A4A]">
                        {c.vehicleSnapshot.plate || 'Sem placa'}
                      </span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#DCEEFF] text-[#0B2A4A]">
                        {STATUS_LABELS[c.status]}
                      </span>
                      {c.clientMode === 'client' && (
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                          Cliente
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-medium text-[#172B3A] mt-1 line-clamp-2">
                      {c.fine.description || 'Infração ainda não descrita'}
                    </p>
                    <p className="text-[11px] text-[#5B7183] mt-0.5">
                      {c.fine.organName || 'Órgão não informado'} • AIT {c.fine.aitNumber || 'não informado'}
                    </p>
                    <p className="text-[11px] text-[#5B7183]">
                      {PHASE_LABELS[c.phase]} {c.personSnapshot.name ? `• ${c.personSnapshot.name}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#EBF2F8]">
                  <span className="text-xs text-[#5B7183]">
                    Prazo: <strong className="text-[#0B2A4A]">{formatCivilDateBR(c.fine.deadlineDate)}</strong>
                  </span>
                  <DeadlineBadge info={deadlineInfo} />
                </div>

                {/* Actions */}
                <div className="grid grid-cols-5 gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => onOpenDetail(c.id)}
                    className="col-span-2 py-2 px-2 rounded-xl bg-[#1479D1] text-white text-xs font-bold hover:bg-[#0F63AD]"
                  >
                    Abrir caso
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditCase(c.id, c.currentStep)}
                    title="Editar"
                    className="py-2 rounded-xl bg-[#EEF6FF] text-[#0B2A4A] text-xs font-semibold flex items-center justify-center gap-1 hover:bg-[#DCEEFF]"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditCase(c.id, 9)}
                    title="Gerar nova versão"
                    className="py-2 rounded-xl bg-[#EEF6FF] text-[#1479D1] text-xs font-semibold flex items-center justify-center gap-1 hover:bg-[#DCEEFF]"
                  >
                    <FilePlus className="w-3.5 h-3.5" />
                  </button>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => void onDuplicateCase(c.id)}
                      title="Duplicar"
                      className="flex-1 py-2 rounded-xl bg-slate-100 text-[#0B2A4A] flex items-center justify-center hover:bg-slate-200"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm('Excluir este caso e seus documentos salvos deste aparelho?')) {
                          void onDeleteCase(c.id);
                        }
                      }}
                      title="Excluir"
                      className="flex-1 py-2 rounded-xl bg-red-50 text-[#D92D20] flex items-center justify-center hover:bg-red-100"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
