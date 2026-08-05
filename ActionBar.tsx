import React from 'react';
import { OSFormData } from '../types/os';
import { CheckCircle2, Circle } from 'lucide-react';

interface ProgressBarProps {
  formData: OSFormData;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ formData }) => {
  // Required fields list to compute progress
  const requiredFields = [
    Boolean(formData.responsavelAbertura?.trim()),
    Boolean(formData.numeroOS?.trim()),
    Boolean(formData.cliente?.trim()),
    Boolean(formData.enderecoCliente?.trim()),
    Boolean(formData.numeroEstabelecimento?.trim()),
    Boolean(formData.sentidoInstalacao),
    Boolean(formData.quantidadeTanques),
    Boolean(formData.modeloTanque?.trim()),
    Boolean(formData.orientacaoTanque),
  ];

  const completedCount = requiredFields.filter(Boolean).length;
  const totalCount = requiredFields.length;
  const percentage = Math.round((completedCount / totalCount) * 100);

  const sections = [
    {
      id: 1,
      title: 'Identificação',
      isComplete:
        Boolean(formData.responsavelAbertura?.trim()) &&
        Boolean(formData.numeroOS?.trim()) &&
        Boolean(formData.cliente?.trim()) &&
        Boolean(formData.enderecoCliente?.trim()) &&
        Boolean(formData.numeroEstabelecimento?.trim()),
    },
    {
      id: 2,
      title: 'Instalação',
      isComplete:
        Boolean(formData.sentidoInstalacao) &&
        Boolean(formData.quantidadeTanques) &&
        Boolean(formData.modeloTanque?.trim()) &&
        Boolean(formData.orientacaoTanque),
    },
    {
      id: 3,
      title: 'Vaporizador',
      isComplete: Boolean(formData.quantidadeVaporizadores),
    },
    {
      id: 4,
      title: 'Observações',
      isComplete: Boolean(formData.observacoes?.trim()),
    },
    {
      id: 5,
      title: 'Anexos',
      isComplete: formData.attachments && formData.attachments.length > 0,
    },
  ];

  return (
    <div className="bg-white rounded-xl p-4 sm:p-5 border border-[#cfd8e3] shadow-xs mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-[#083f76] uppercase tracking-wider">
            Progresso do Preenchimento
          </span>
          <span className="text-xs font-semibold px-2 py-0.5 bg-[#eaf3fb] text-[#0b5cab] rounded-full">
            {completedCount} de {totalCount} campos essenciais
          </span>
        </div>
        <span className="text-sm font-bold text-[#0b5cab] self-end sm:self-auto">
          {percentage}% concluído
        </span>
      </div>

      <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden mb-4 border border-slate-200">
        <div
          className="bg-gradient-to-r from-[#0b5cab] to-[#168553] h-full transition-all duration-300 ease-out"
          style={{ width: `${percentage}%` }}
        ></div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-2 border-t border-slate-100 text-xs">
        {sections.map((sec) => (
          <div key={sec.id} className="flex items-center gap-1.5 text-slate-600">
            {sec.isComplete ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-[#168553] shrink-0" />
            ) : (
              <Circle className="w-3.5 h-3.5 text-slate-300 shrink-0" />
            )}
            <span className={`truncate ${sec.isComplete ? 'font-medium text-slate-800' : ''}`}>
              {sec.title}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
