import React from 'react';
import { Home, FilePlus2, FolderKanban, GraduationCap, Menu } from 'lucide-react';
import type { AppTab } from '../types';

interface BottomNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  casesCount: number;
}

const ITEMS: Array<{ id: AppTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'inicio', label: 'Início', icon: Home },
  { id: 'nova_analise', label: 'Nova análise', icon: FilePlus2 },
  { id: 'meus_casos', label: 'Meus casos', icon: FolderKanban },
  { id: 'aprenda', label: 'Aprenda', icon: GraduationCap },
  { id: 'mais', label: 'Mais', icon: Menu },
];

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onSelectTab, casesCount }) => {
  return (
    <nav
      aria-label="Navegação principal"
      className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#D6E4F0] safe-bottom"
    >
      <div className="max-w-xl mx-auto grid grid-cols-5 px-1 pt-1.5">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`relative flex flex-col items-center justify-center py-1.5 rounded-xl transition ${
                isActive ? 'text-[#1479D1]' : 'text-[#5B7183] hover:text-[#0B2A4A]'
              }`}
            >
              <div
                className={`p-1.5 rounded-xl transition ${
                  isActive ? 'bg-[#DCEEFF]' : 'bg-transparent'
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <span className={`text-[11px] mt-0.5 leading-tight ${isActive ? 'font-bold' : 'font-medium'}`}>
                {item.label}
              </span>
              {item.id === 'meus_casos' && casesCount > 0 && (
                <span className="absolute top-1 right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#1479D1] text-white text-[10px] font-bold flex items-center justify-center">
                  {casesCount > 99 ? '99+' : casesCount}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
