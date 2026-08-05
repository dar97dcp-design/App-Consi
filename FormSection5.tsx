import React from 'react';
import { FileText, Save, Clock, Flame } from 'lucide-react';

interface HeaderProps {
  lastSavedAt: string | null;
  onSaveDraft: () => void;
}

export const Header: React.FC<HeaderProps> = ({ lastSavedAt, onSaveDraft }) => {
  return (
    <header className="bg-gradient-to-r from-[#0b5cab] to-[#083f76] text-white shadow-md rounded-b-xl mb-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/10 rounded-lg flex items-center justify-center border border-white/20 shadow-inner">
              <Flame className="w-7 h-7 text-amber-300 fill-amber-300/20" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-2xl tracking-tight text-white">CONSIGAZ</span>
                <span className="bg-amber-400/20 text-amber-200 text-xs px-2 py-0.5 rounded font-semibold border border-amber-300/30">
                  GLP
                </span>
              </div>
              <h1 className="text-sm font-medium text-blue-100 flex items-center gap-1.5 mt-0.5">
                <FileText className="w-4 h-4 text-blue-200" />
                PROJETO CORPORATIVO – REGISTRO DE O.S.
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 self-end md:self-auto">
            {lastSavedAt && (
              <div className="hidden sm:flex items-center gap-1.5 text-xs bg-white/10 text-blue-100 px-3 py-1.5 rounded-md border border-white/10">
                <Clock className="w-3.5 h-3.5 text-blue-200" />
                <span>Salvo: {lastSavedAt}</span>
              </div>
            )}
            <button
              onClick={onSaveDraft}
              type="button"
              className="flex items-center gap-2 bg-white/15 hover:bg-white/25 active:bg-white/30 text-white text-xs sm:text-sm font-medium px-3.5 py-2 rounded-lg border border-white/20 transition-all cursor-pointer shadow-sm"
              title="Salvar rascunho no navegador"
            >
              <Save className="w-4 h-4 text-amber-300" />
              <span>Salvar Rascunho</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
