import React from 'react';
import {
  OSFormData,
  QuantidadeVaporizadores,
  ModeloVaporizador,
  PitStop,
  ValidationErrors,
} from '../types/os';
import { Gauge, Cpu, Zap, Flame, Thermometer } from 'lucide-react';

interface FormSection3Props {
  formData: OSFormData;
  errors: ValidationErrors;
  onChange: (field: keyof OSFormData, value: any) => void;
}

export const FormSection3: React.FC<FormSection3Props> = ({ formData, errors, onChange }) => {
  const qtdVaporizadorOptions: QuantidadeVaporizadores[] = ['1', '2', 'Não se aplica'];
  const modeloVaporizadorOptions: ModeloVaporizador[] = [
    'Vaporizador elétrico',
    'Vaporizador feedback',
    'Vaporizador elétrico classificado',
    'Vaporizador a gás',
    'Outra',
  ];
  const pitStopOptions: PitStop[] = ['Sim', 'Não'];

  const capacidadeVaporizadorOptions = [
    '50 Kg/h',
    '100 Kg/h',
    '150 Kg/h',
    '160 Kg/h',
    '200 Kg/h',
    '240 Kg/h',
    '250 Kg/h',
    '300 Kg/h',
    '320 Kg/h',
    '400 Kg/h',
    '500 Kg/h',
    '600 Kg/h',
    '750 Kg/h',
    '1000 Kg/h',
    '1400 Kg/h',
    '1500 Kg/h',
    '2000 Kg/h',
  ];

  const isVaporizadorDisabled = formData.quantidadeVaporizadores === 'Não se aplica';

  return (
    <section className="bg-white rounded-xl border border-[#cfd8e3] shadow-xs overflow-hidden mb-6 transition-all hover:border-[#0b5cab]/40">
      <div className="bg-gradient-to-r from-[#eaf3fb] to-white border-b border-[#cfd8e3] px-5 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-lg bg-[#0b5cab] text-white flex items-center justify-center font-bold text-xs shadow-xs">
            3
          </span>
          <h2 className="text-base font-bold text-[#083f76] tracking-tight">
            Vaporizador e Equipamentos Complementares
          </h2>
        </div>
      </div>

      <div className="p-5 sm:p-6 space-y-6">
        {/* 10. Quantidade de Vaporizadores */}
        <div>
          <label className="block text-xs font-bold text-[#1f2937] uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Gauge className="w-3.5 h-3.5 text-[#0b5cab]" />
            10. Vaporizador (Quantidade)
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-3 gap-2.5 max-w-md">
            {qtdVaporizadorOptions.map((option) => {
              const isChecked = formData.quantidadeVaporizadores === option;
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
                    name="quantidadeVaporizadores"
                    value={option}
                    checked={isChecked}
                    onChange={() => {
                      onChange('quantidadeVaporizadores', option);
                      if (option === 'Não se aplica') {
                        onChange('modeloVaporizador', '');
                        onChange('modeloVaporizadorOutro', '');
                        onChange('capacidadeVaporizador', '');
                      }
                    }}
                    className="sr-only"
                  />
                  <span>{option}</span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Bloco condicional Vaporizador (Modelos e Capacidade) */}
        <div
          className={`space-y-5 p-4 rounded-xl transition-all border ${
            isVaporizadorDisabled
              ? 'bg-slate-50 opacity-60 border-slate-200 pointer-events-none'
              : 'bg-white border-blue-100/80'
          }`}
        >
          {/* 11. Modelo do vaporizador */}
          <div>
            <label className="block text-xs font-bold text-[#1f2937] uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-[#0b5cab]" />
              11. Modelo do vaporizador
              {isVaporizadorDisabled && <span className="text-slate-400 font-normal">(Desativado: Não se aplica)</span>}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {modeloVaporizadorOptions.map((option) => {
                const isChecked = formData.modeloVaporizador === option;
                return (
                  <label
                    key={option}
                    className={`flex items-center p-3 rounded-lg border text-xs font-medium transition-all select-none ${
                      isVaporizadorDisabled
                        ? 'border-slate-200 bg-slate-100 text-slate-400'
                        : isChecked
                        ? 'border-[#0b5cab] bg-[#eaf3fb] text-[#083f76] font-bold shadow-xs'
                        : 'border-[#cfd8e3] bg-slate-50/50 hover:bg-slate-100/80 text-slate-700 cursor-pointer'
                    }`}
                  >
                    <input
                      type="radio"
                      name="modeloVaporizador"
                      value={option}
                      disabled={isVaporizadorDisabled}
                      checked={isChecked}
                      onChange={() => onChange('modeloVaporizador', option)}
                      className="mr-2 text-[#0b5cab] focus:ring-[#0b5cab]"
                    />
                    <span>{option}</span>
                  </label>
                );
              })}
            </div>

            {/* Campo condicional Outro Modelo Vaporizador */}
            {!isVaporizadorDisabled && formData.modeloVaporizador === 'Outra' && (
              <div className="mt-3 bg-blue-50/50 p-3.5 rounded-lg border border-blue-100">
                <label className="block text-xs font-semibold text-[#083f76] mb-1">
                  Especifique o modelo do vaporizador <span className="text-[#b42318]">*</span>
                </label>
                <input
                  type="text"
                  value={formData.modeloVaporizadorOutro || ''}
                  onChange={(e) => onChange('modeloVaporizadorOutro', e.target.value)}
                  placeholder="Informe fabricante ou especificações..."
                  className={`w-full px-3.5 py-2 rounded-md border text-sm bg-white ${
                    errors.modeloVaporizadorOutro ? 'border-[#b42318]' : 'border-[#cfd8e3]'
                  }`}
                />
                {errors.modeloVaporizadorOutro && (
                  <p className="text-xs text-[#b42318] font-medium mt-1">{errors.modeloVaporizadorOutro}</p>
                )}
              </div>
            )}
          </div>

          {/* 12. Capacidade do vaporizador */}
          <div>
            <label className="block text-xs font-bold text-[#1f2937] uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-[#0b5cab]" />
              12. Capacidade do vaporizador
            </label>
            <select
              name="capacidadeVaporizador"
              disabled={isVaporizadorDisabled}
              value={formData.capacidadeVaporizador || ''}
              onChange={(e) => onChange('capacidadeVaporizador', e.target.value)}
              className={`w-full px-3.5 py-2.5 rounded-lg border text-sm transition-all focus:outline-none focus:ring-2 ${
                isVaporizadorDisabled
                  ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                  : 'border-[#cfd8e3] focus:border-[#0b5cab] focus:ring-[#0b5cab]/20 bg-white'
              }`}
            >
              <option value="">Selecione a capacidade do vaporizador...</option>
              {capacidadeVaporizadorOptions.map((cap) => (
                <option key={cap} value={cap}>
                  {cap}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
          {/* 13. Pit Stop */}
          <div>
            <label className="block text-xs font-bold text-[#1f2937] uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-[#0b5cab]" />
              13. Pit Stop
            </label>
            <div className="grid grid-cols-2 gap-3">
              {pitStopOptions.map((option) => {
                const isChecked = formData.pitStop === option;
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
                      name="pitStop"
                      value={option}
                      checked={isChecked}
                      onChange={() => onChange('pitStop', option)}
                      className="sr-only"
                    />
                    <span>{option}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* 14. GERADOR DE AGUA QUENTE (AQA)- MODELO E CAPACIDADE */}
          <div>
            <label className="block text-xs font-bold text-[#1f2937] uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Thermometer className="w-3.5 h-3.5 text-[#0b5cab]" />
              14. GERADOR DE AGUA QUENTE (AQA)- MODELO E CAPACIDADE
              {formData.modeloVaporizador === 'Vaporizador feedback' && (
                <span className="text-[#b42318]">*</span>
              )}
            </label>
            <input
              type="text"
              name="aquecedorAgua"
              value={formData.aquecedorAgua || ''}
              onChange={(e) => onChange('aquecedorAgua', e.target.value)}
              placeholder="Informe fabricante, modelo e capacidade..."
              className={`w-full px-3.5 py-2.5 rounded-lg border text-sm transition-all focus:outline-none focus:ring-2 ${
                errors.aquecedorAgua
                  ? 'border-[#b42318] focus:ring-[#b42318]/20 bg-red-50/20'
                  : 'border-[#cfd8e3] focus:border-[#0b5cab] focus:ring-[#0b5cab]/20 bg-white'
              }`}
            />
            {errors.aquecedorAgua && (
              <p className="text-xs text-[#b42318] font-medium mt-1">{errors.aquecedorAgua}</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
