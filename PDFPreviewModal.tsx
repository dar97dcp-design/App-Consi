import React from 'react';
import { OSFormData, ValidationErrors } from '../types/os';
import { User, Mail, Hash, Building2, MapPin, Calendar } from 'lucide-react';

interface FormSection1Props {
  formData: OSFormData;
  errors: ValidationErrors;
  onChange: (field: keyof OSFormData, value: any) => void;
}

export const FormSection1: React.FC<FormSection1Props> = ({ formData, errors, onChange }) => {
  const dataPreenchimentoVal = formData.dataPreenchimento || new Date().toLocaleDateString('pt-BR');

  return (
    <section className="bg-white rounded-xl border border-[#cfd8e3] shadow-xs overflow-hidden mb-6 transition-all hover:border-[#0b5cab]/40">
      <div className="bg-gradient-to-r from-[#eaf3fb] to-white border-b border-[#cfd8e3] px-5 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-lg bg-[#0b5cab] text-white flex items-center justify-center font-bold text-xs shadow-xs">
            1
          </span>
          <h2 className="text-base font-bold text-[#083f76] tracking-tight">
            Identificação da Ordem de Serviço
          </h2>
        </div>
        <span className="text-xs text-slate-500 font-medium">* Campos obrigatórios</span>
      </div>

      <div className="p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Data do preenchimento (não editável) */}
          <div>
            <label className="block text-xs font-bold text-[#1f2937] uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#0b5cab]" />
              Data do Preenchimento
            </label>
            <input
              type="text"
              readOnly
              disabled
              value={dataPreenchimentoVal}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#cfd8e3] bg-slate-100 text-slate-700 font-semibold text-sm cursor-not-allowed select-none shadow-xs"
            />
          </div>

          {/* 1. Nome do responsável */}
          <div>
            <label className="block text-xs font-bold text-[#1f2937] uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-[#0b5cab]" />
              1. Responsável abertura <span className="text-[#b42318]">*</span>
            </label>
            <input
              type="text"
              name="responsavelAbertura"
              value={formData.responsavelAbertura}
              onChange={(e) => onChange('responsavelAbertura', e.target.value)}
              placeholder="Ex.: João da Silva"
              className={`w-full px-3.5 py-2.5 rounded-lg border text-sm transition-all focus:outline-none focus:ring-2 ${
                errors.responsavelAbertura
                  ? 'border-[#b42318] focus:ring-[#b42318]/20 bg-red-50/20'
                  : 'border-[#cfd8e3] focus:border-[#0b5cab] focus:ring-[#0b5cab]/20 bg-white'
              }`}
            />
            {errors.responsavelAbertura && (
              <p className="text-xs text-[#b42318] font-medium mt-1">{errors.responsavelAbertura}</p>
            )}
          </div>

          {/* E-mail do responsável abertura */}
          <div>
            <label className="block text-xs font-bold text-[#1f2937] uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-[#0b5cab]" />
              E-mail Responsável Abertura <span className="text-[#b42318]">*</span>
            </label>
            <input
              type="email"
              name="emailResponsavelAbertura"
              value={formData.emailResponsavelAbertura || ''}
              onChange={(e) => onChange('emailResponsavelAbertura', e.target.value.trim())}
              placeholder="Ex.: joao.silva@empresa.com.br"
              className={`w-full px-3.5 py-2.5 rounded-lg border text-sm transition-all focus:outline-none focus:ring-2 ${
                errors.emailResponsavelAbertura
                  ? 'border-[#b42318] focus:ring-[#b42318]/20 bg-red-50/20'
                  : 'border-[#cfd8e3] focus:border-[#0b5cab] focus:ring-[#0b5cab]/20 bg-white'
              }`}
            />
            {errors.emailResponsavelAbertura && (
              <p className="text-xs text-[#b42318] font-medium mt-1">{errors.emailResponsavelAbertura}</p>
            )}
          </div>

          {/* 2. Nº O.S. do Projeto */}
          <div>
            <label className="block text-xs font-bold text-[#1f2937] uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Hash className="w-3.5 h-3.5 text-[#0b5cab]" />
              2. Nº O.S. DO PROJETO <span className="text-[#b42318]">*</span>
            </label>
            <input
              type="text"
              name="numeroOS"
              value={formData.numeroOS}
              onChange={(e) => onChange('numeroOS', e.target.value.trimStart())}
              placeholder="Ex.: OS-2026-8890"
              className={`w-full px-3.5 py-2.5 rounded-lg border text-sm font-semibold tracking-wide transition-all focus:outline-none focus:ring-2 ${
                errors.numeroOS
                  ? 'border-[#b42318] focus:ring-[#b42318]/20 bg-red-50/20'
                  : 'border-[#cfd8e3] focus:border-[#0b5cab] focus:ring-[#0b5cab]/20 bg-white'
              }`}
            />
            {errors.numeroOS && (
              <p className="text-xs text-[#b42318] font-medium mt-1">{errors.numeroOS}</p>
            )}
          </div>

          {/* Nº O.S. de Visita (Opcional) */}
          <div>
            <label className="block text-xs font-bold text-[#1f2937] uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Hash className="w-3.5 h-3.5 text-slate-400" />
              Nº O.S. DE VISITA <span className="text-slate-400 font-normal lowercase">(opcional)</span>
            </label>
            <input
              type="text"
              name="numeroOSVisita"
              value={formData.numeroOSVisita || ''}
              onChange={(e) => onChange('numeroOSVisita', e.target.value.trimStart())}
              placeholder="Ex.: VIS-2026-0012"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#cfd8e3] text-sm tracking-wide transition-all focus:outline-none focus:border-[#0b5cab] focus:ring-2 focus:ring-[#0b5cab]/20 bg-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5">
          {/* 3. Nome do cliente */}
          <div>
            <label className="block text-xs font-bold text-[#1f2937] uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-[#0b5cab]" />
              3. Nome do Cliente <span className="text-[#b42318]">*</span>
            </label>
            <input
              type="text"
              name="cliente"
              value={formData.cliente}
              onChange={(e) => onChange('cliente', e.target.value)}
              placeholder="Ex.: Restauração e Panificadora Indústria S/A"
              className={`w-full px-3.5 py-2.5 rounded-lg border text-sm transition-all focus:outline-none focus:ring-2 ${
                errors.cliente
                  ? 'border-[#b42318] focus:ring-[#b42318]/20 bg-red-50/20'
                  : 'border-[#cfd8e3] focus:border-[#0b5cab] focus:ring-[#0b5cab]/20 bg-white'
              }`}
            />
            {errors.cliente && (
              <p className="text-xs text-[#b42318] font-medium mt-1">{errors.cliente}</p>
            )}
          </div>
        </div>

        {/* 4. Endereço do cliente */}
        <div>
          <label className="block text-xs font-bold text-[#1f2937] uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#0b5cab]" />
            4. Endereço do Cliente <span className="text-[#b42318]">*</span>
          </label>
          <textarea
            name="enderecoCliente"
            rows={2}
            value={formData.enderecoCliente}
            onChange={(e) => onChange('enderecoCliente', e.target.value)}
            placeholder="Av. das Indústrias, Bairro Industrial, São Paulo - SP, CEP 01234-567"
            className={`w-full px-3.5 py-2.5 rounded-lg border text-sm transition-all focus:outline-none focus:ring-2 ${
              errors.enderecoCliente
                ? 'border-[#b42318] focus:ring-[#b42318]/20 bg-red-50/20'
                : 'border-[#cfd8e3] focus:border-[#0b5cab] focus:ring-[#0b5cab]/20 bg-white'
            }`}
          />
          {errors.enderecoCliente && (
            <p className="text-xs text-[#b42318] font-medium mt-1">{errors.enderecoCliente}</p>
          )}
        </div>
      </div>
    </section>
  );
};
