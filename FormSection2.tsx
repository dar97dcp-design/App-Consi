import { OSFormData, ValidationErrors } from '../types/os';

export function validateOSForm(data: OSFormData): { isValid: boolean; errors: ValidationErrors } {
  const errors: ValidationErrors = {};

  // Seção 1
  if (!data.responsavelAbertura?.trim()) {
    errors.responsavelAbertura = 'O nome do responsável pela abertura da O.S. é obrigatório.';
  }

  if (!data.emailResponsavelAbertura?.trim()) {
    errors.emailResponsavelAbertura = 'O e-mail do responsável é obrigatório.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.emailResponsavelAbertura.trim())) {
    errors.emailResponsavelAbertura = 'Informe um e-mail válido.';
  }

  if (!data.numeroOS?.trim()) {
    errors.numeroOS = 'O número da O.S. é obrigatório.';
  }

  if (!data.cliente?.trim()) {
    errors.cliente = 'O nome do cliente é obrigatório.';
  }

  if (!data.enderecoCliente?.trim()) {
    errors.enderecoCliente = 'O endereço do cliente é obrigatório.';
  }

  // Seção 2
  if (!data.quantidadeTanques) {
    errors.quantidadeTanques = 'Selecione a quantidade de tanques.';
  } else if (data.quantidadeTanques === 'Outra') {
    const qty = parseInt(data.quantidadeTanquesOutro || '0', 10);
    if (isNaN(qty) || qty < 1) {
      errors.quantidadeTanquesOutro = 'Informe uma quantidade válida de tanques (mínimo 1).';
    }
  }

  if (!data.modeloTanque?.trim()) {
    errors.modeloTanque = 'Informe o modelo do tanque (ex.: P190, B500, B1000).';
  }

  if (!data.orientacaoTanque) {
    errors.orientacaoTanque = 'Selecione a orientação do tanque (Vertical ou Horizontal).';
  }

  // Seção 3
  if (data.quantidadeVaporizadores && data.quantidadeVaporizadores !== 'Não se aplica') {
    if (data.modeloVaporizador === 'Outra' && !data.modeloVaporizadorOutro?.trim()) {
      errors.modeloVaporizadorOutro = 'Por favor, especifique o modelo do vaporizador.';
    }
  }

  if (data.modeloVaporizador === 'Vaporizador feedback' && !data.aquecedorAgua?.trim()) {
    errors.aquecedorAgua = 'O Gerador de Água Quente (AQA) é obrigatório para Vaporizador feedback.';
  }

  // Seção 4
  if (data.observacoes && data.observacoes.length > 3000) {
    errors.observacoes = 'As observações ultrapassaram o limite máximo de 3000 caracteres.';
  }

  // Seção 5
  if (data.attachments && data.attachments.length > 5) {
    errors.attachments = 'É permitido anexar no máximo 5 arquivos.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}
