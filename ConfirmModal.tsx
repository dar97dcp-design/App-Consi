import React from 'react';
import { OSFormData, OrientacaoTanque, ValidationErrors } from '../types/os';
import { Container, Box, Compass } from 'lucide-react';

interface FormSection2Props {
  formData: OSFormData;
  errors: ValidationErrors;
  onChange: (field: keyof OSFormData, value: any) => void;
}

export const FormSection2: React.FC<FormSection2Props> = ({ formData, errors, onChange }) => {
  const orientacaoOptions: OrientacaoTanque[] = ['Vertical — V', 'Horizontal — H'];
  const modelosTanqueOptions = [
    'P45',
    'B100',
    'B125',
    'B190',
    'B500',
    'B640',
    'B1000',
    'B2000',
    'B2500',
    'B3500',
    'B4000',
    'B5500',
    'B17000',
    'B20000',
    'REDE',
    'B10000',
    'B60000',
    'B100000',
  ];

  // Opções de 1 a 28 tanques
  const tanquesOptions = Array.from({ length: 28 }, (_, i) => i + 1);

  return (
    <section className="bg-white rounded-xl border border-[#cfd8e3] shadow-xs overflow-hidden mb-6 transition-all hover:border-[#0b5cab]/40">
      <div className="bg-gradient-to-r from-[#eaf3fb] to-white border-b border-[#cfd8e3] px-5 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-lg bg-[#0b5cab] text-white flex items-center justify-center font-bold text-xs shadow-xs">
            2
          </span>
          <h2 className="text-base font-bold text-[#083f76] tracking-tight">
            Configuração da Instalação
          </h2>
        </div>
      </div>

      <div className="p-5 sm:p-6 space-y-6">
        {/* 5. Quantidade de tanques */}
        <div>
          <label className="block text-xs font-bold text-[#1f2937] uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Container className="w-3.5 h-3.5 text-[#0b5cab]" />
            5. Quantidade de tanques <span className="text-[#b42318]">*</span>
          </label>
          <select
            name="quantidadeTanques"
            value={formData.quantidadeTanques}
            onChange={(e) => onChange('quantidadeTanques', e.target.value)}
            className={`w-full px-3.5 py-2.5 rounded-lg border text-sm transition-all focus:outline-none focus:ring-2 ${
              errors.quantidadeTanques
                ? 'border-[#b42318] focus:ring-[#b42318]/20 bg-red-50/20'
                : 'border-[#cfd8e3] focus:border-[#0b5cab] focus:ring-[#0b5cab]/20 bg-white'
            }`}
          >
            <option value="">Selecione a quantidade de tanques...</option>
            {tanquesOptions.map((num) => (
              <option key={num} value={num.toString()}>
                {num} {num === 1 ? 'tanque' : 'tanques'}
              </option>
            ))}
          </select>
          {errors.quantidadeTanques && (
            <p className="text-xs text-[#b42318] font-medium mt-1.5">{errors.quantidadeTanques}</p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* 6. Modelo do tanque */}
          <div>
            <label className="block text-xs font-bold text-[#1f2937] uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Box className="w-3.5 h-3.5 text-[#0b5cab]" />
              6. Modelo do tanque <span className="text-[#b42318]">*</span>
            </label>
            <select
              name="modeloTanque"
              value={formData.modeloTanque}
              onChange={(e) => onChange('modeloTanque', e.target.value)}
              className={`w-full px-3.5 py-2.5 rounded-lg border text-sm transition-all focus:outline-none focus:ring-2 ${
                errors.modeloTanque
                  ? 'border-[#b42318] focus:ring-[#b42318]/20 bg-red-50/20'
                  : 'border-[#cfd8e3] focus:border-[#0b5cab] focus:ring-[#0b5cab]/20 bg-white'
              }`}
            >
              <option value="">Selecione o modelo do tanque...</option>
              {modelosTanqueOptions.map((mod) => (
                <option key={mod} value={mod}>
                  {mod}
                </option>
              ))}
            </select>
            {errors.modeloTanque && (
              <p className="text-xs text-[#b42318] font-medium mt-1">{errors.modeloTanque}</p>
            )}
          </div>

          {/* 7. Orientação do tanque */}
          <div>
            <label className="block text-xs font-bold text-[#1f2937] uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-[#0b5cab]" />
              7. Orientação do tanque <span className="text-[#b42318]">*</span>
            </label>
            <div className="grid grid-cols-2 gap-3 mt-1">
              {orientacaoOptions.map((option) => {
                const isChecked = formData.orientacaoTanque === option;
                return (
                  <label
                    key={option}
                    className={`flex items-center justify-center p-3 rounded-lg border text-xs font-medium cursor-pointer transition-all select-none text-center ${
                      isChecked
                        ? 'border-[#0b5cab] bg-[#eaf3fb] text-[#083f76] font-bold shadow-xs'
                        : 'border-[#cfd8e3] bg-slate-50/50 hover:bg-slate-100/80 text-slate-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name="orientacaoTanque"
                      value={option}
                      checked={isChecked}
                      onChange={() => onChange('orientacaoTanque', option)}
                      className="sr-only"
                    />
                    <span>{option}</span>
                  </label>
                );
              })}
            </div>
            {errors.orientacaoTanque && (
              <p className="text-xs text-[#b42318] font-medium mt-1">{errors.orientacaoTanque}</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
