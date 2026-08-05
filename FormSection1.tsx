import { OSFormData } from '../types/os';

const STORAGE_KEY = 'CONSIGAZ_OS_DRAFT_V1';
const TIMESTAMP_KEY = 'CONSIGAZ_OS_DRAFT_TIME';

export interface DraftStorage {
  data: Omit<OSFormData, 'attachments'>;
  savedAt: string;
}

export function saveDraft(formData: OSFormData): string {
  try {
    // Exclude file binary objects before saving to localStorage
    const { attachments, ...dataToSave } = formData;
    const now = new Date();
    const formattedDate = `${now.toLocaleDateString('pt-BR')} às ${now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;

    localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
    localStorage.setItem(TIMESTAMP_KEY, formattedDate);
    return formattedDate;
  } catch (error) {
    console.error('Erro ao salvar rascunho no localStorage:', error);
    return '';
  }
}

export function loadDraft(): { data: Partial<OSFormData>; savedAt: string | null } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const savedAt = localStorage.getItem(TIMESTAMP_KEY);

    if (!raw) {
      return { data: {}, savedAt: null };
    }

    const data = JSON.parse(raw);
    return { data, savedAt };
  } catch (error) {
    console.error('Erro ao carregar rascunho:', error);
    return { data: {}, savedAt: null };
  }
}

export function clearDraft(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(TIMESTAMP_KEY);
  } catch (error) {
    console.error('Erro ao limpar rascunho:', error);
  }
}
