export type SentidoInstalacao = 'Linha' | 'Em L' | 'Em U' | 'Agrupado' | 'Nicho' | 'Outra';
export type QuantidadeTanques = string;
export type OrientacaoTanque = 'Vertical — V' | 'Horizontal — H';
export type QuantidadeVaporizadores = '1' | '2' | 'Não se aplica';
export type ModeloVaporizador =
  | 'Vaporizador elétrico'
  | 'Vaporizador feedback'
  | 'Vaporizador elétrico classificado'
  | 'Vaporizador a gás'
  | 'Outra';
export type PitStop = 'Sim' | 'Não';

export interface AttachmentFile {
  id: string;
  file: File;
  name: string;
  size: number;
  type: string;
  extension: string;
  formattedSize: string;
}

export interface OSFormData {
  // Seção 1
  dataPreenchimento?: string;
  responsavelAbertura: string;
  emailResponsavelAbertura?: string;
  numeroOS: string;
  numeroOSVisita?: string;
  cliente: string;
  enderecoCliente: string;
  numeroEstabelecimento: string;

  // Seção 2
  sentidoInstalacao: SentidoInstalacao | '';
  sentidoInstalacaoOutro?: string;
  quantidadeTanques: QuantidadeTanques | '';
  quantidadeTanquesOutro?: string;
  modeloTanque: string;
  orientacaoTanque: OrientacaoTanque | '';

  // Seção 3
  quantidadeVaporizadores: QuantidadeVaporizadores | '';
  modeloVaporizador?: ModeloVaporizador | '';
  modeloVaporizadorOutro?: string;
  capacidadeVaporizador?: string;
  pitStop?: PitStop | '';
  aquecedorAgua?: string;

  // Seção 4
  observacoes: string;

  // Seção 5 - Attachments state metadata
  attachments: AttachmentFile[];
}

export interface ValidationErrors {
  [key: string]: string;
}

export interface ToastNotification {
  id: string;
  type: 'success' | 'danger' | 'warning' | 'info';
  title: string;
  message: string;
  previewUrl?: string | null;
}
