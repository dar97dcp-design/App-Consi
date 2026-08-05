import { useState, useEffect, useCallback } from 'react';
import { OSFormData, ValidationErrors, ToastNotification, AttachmentFile } from './types/os';
import { validateOSForm, formatFileSize } from './utils/validation';
import { saveDraft, loadDraft, clearDraft } from './utils/storage';
import { generateOSPDF, downloadPDFFile } from './utils/pdfGenerator';

import { Header } from './components/Header';
import { ProgressBar } from './components/ProgressBar';
import { FormSection1 } from './components/FormSection1';
import { FormSection2 } from './components/FormSection2';
import { FormSection3 } from './components/FormSection3';
import { FormSection4 } from './components/FormSection4';
import { FormSection5 } from './components/FormSection5';
import { ActionBar } from './components/ActionBar';
import { PDFPreviewModal } from './components/PDFPreviewModal';
import { ConfirmModal } from './components/ConfirmModal';
import { NotificationToast } from './components/NotificationToast';

const initialFormData: OSFormData = {
  dataPreenchimento: new Date().toLocaleDateString('pt-BR'),
  responsavelAbertura: '',
  emailResponsavelAbertura: '',
  numeroOS: '',
  numeroOSVisita: '',
  cliente: '',
  enderecoCliente: '',
  numeroEstabelecimento: '',
  sentidoInstalacao: '',
  sentidoInstalacaoOutro: '',
  quantidadeTanques: '',
  quantidadeTanquesOutro: '',
  modeloTanque: '',
  orientacaoTanque: '',
  quantidadeVaporizadores: 'Não se aplica',
  modeloVaporizador: '',
  modeloVaporizadorOutro: '',
  capacidadeVaporizador: '',
  pitStop: 'Não',
  aquecedorAgua: '',
  observacoes: '',
  attachments: [],
};

export default function App() {
  const [formData, setFormData] = useState<OSFormData>(initialFormData);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);

  // Modals & States
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [isSubmittingEmail, setIsSubmittingEmail] = useState(false);
  const [notifications, setNotifications] = useState<ToastNotification[]>([]);

  // Add toast alert helper
  const addToast = useCallback(
    (
      type: 'success' | 'danger' | 'warning' | 'info',
      title: string,
      message: string,
      previewUrl?: string | null
    ) => {
      const id = Date.now().toString() + Math.random().toString().slice(2, 5);
      setNotifications((prev) => [...prev, { id, type, title, message, previewUrl }]);

      setTimeout(() => {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
      }, 7000);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  // Restore draft on initial load
  useEffect(() => {
    const { data, savedAt } = loadDraft();
    if (data && Object.keys(data).length > 0) {
      setFormData((prev) => ({
        ...prev,
        ...data,
      }));
      setLastSavedAt(savedAt);
      addToast('info', 'Rascunho Carregado', `Dados recuperados do último salvamento (${savedAt}).`);
    }
  }, [addToast]);

  // Handle input change
  const handleChange = (field: keyof OSFormData, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Clear specific field validation error when edited
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  // Add attachments
  const handleAddAttachments = (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    const newAttachments: AttachmentFile[] = fileArray.map((file) => {
      const ext = file.name.split('.').pop() || '';
      return {
        id: Date.now().toString() + Math.random().toString().slice(2, 7),
        file,
        name: file.name,
        size: file.size,
        type: file.type,
        extension: ext,
        formattedSize: formatFileSize(file.size),
      };
    });

    setFormData((prev) => ({
      ...prev,
      attachments: [...prev.attachments, ...newAttachments].slice(0, 5),
    }));

    if (errors.attachments) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.attachments;
        return next;
      });
    }
  };

  // Remove attachment
  const handleRemoveAttachment = (id: string) => {
    setFormData((prev) => ({
      ...prev,
      attachments: prev.attachments.filter((a) => a.id !== id),
    }));
  };

  // Save Draft
  const handleSaveDraft = () => {
    const savedTime = saveDraft(formData);
    if (savedTime) {
      setLastSavedAt(savedTime);
      addToast('success', 'Rascunho Salvo', `Seus dados foram salvos no dispositivo às ${savedTime}.`);
    } else {
      addToast('danger', 'Erro ao Salvar', 'Não foi possível salvar o rascunho localmente.');
    }
  };

  // Scroll to first form error if invalid
  const scrollToFirstError = (validationErrors: ValidationErrors) => {
    const firstKey = Object.keys(validationErrors)[0];
    if (firstKey) {
      const element = document.getElementsByName(firstKey)[0];
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        element.focus();
      }
    }
  };

  // Generate & Download PDF
  const handleGeneratePDF = async () => {
    const { isValid, errors: valErrors } = validateOSForm(formData);
    if (!isValid) {
      setErrors(valErrors);
      addToast(
        'warning',
        'Formulário Incompleto',
        'Por favor, preencha todos os campos obrigatórios marcados antes de gerar o PDF.'
      );
      scrollToFirstError(valErrors);
      return;
    }

    setIsGeneratingPDF(true);
    try {
      const { blob, filename } = await generateOSPDF(formData);
      downloadPDFFile(blob, filename);
      addToast('success', 'PDF Gerado com Sucesso', `O arquivo "${filename}" foi baixado para o seu computador.`);
    } catch (err) {
      console.error('Erro ao gerar PDF:', err);
      addToast('danger', 'Erro no PDF', 'Falha ao processar o documento PDF. Tente novamente ou use a opção Imprimir.');
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  // Submit via Email
  const handleSubmitEmail = async () => {
    const { isValid, errors: valErrors } = validateOSForm(formData);
    if (!isValid) {
      setErrors(valErrors);
      addToast(
        'warning',
        'Preenchimento Incompleto',
        'Verifique os campos obrigatórios destacados em vermelho antes de enviar.'
      );
      scrollToFirstError(valErrors);
      return;
    }

    setIsSubmittingEmail(true);

    try {
      // 1. Generate PDF blob
      const { blob: pdfBlob, filename: pdfFilename } = await generateOSPDF(formData);

      // 2. Prepare FormData payload
      const bodyFormData = new FormData();
      bodyFormData.append('payload', JSON.stringify(formData));
      bodyFormData.append('pdf', pdfBlob, pdfFilename);

      if (formData.attachments && formData.attachments.length > 0) {
        formData.attachments.forEach((att) => {
          bodyFormData.append('anexos', att.file, att.name);
        });
      }

      // 3. Post to backend endpoint /api/orders
      const response = await fetch('/api/orders', {
        method: 'POST',
        body: bodyFormData,
      });

      const result = await response.json();

      if (response.ok && result.ok) {
        addToast(
          'success',
          'O.S. Enviada com Sucesso!',
          `A Ordem de Serviço Nº ${result.orderNumber || formData.numeroOS} foi registrada e enviada por e-mail com os anexos.`,
          result.previewEmailUrl
        );

        // Optionally update saved draft state
        saveDraft(formData);
      } else {
        throw new Error(result.message || 'Falha ao enviar e-mail.');
      }
    } catch (err: any) {
      console.error('Erro ao enviar O.S. por e-mail:', err);
      addToast(
        'danger',
        'Erro no Envio',
        err.message || 'Ocorreu um erro ao conectar ao servidor. Verifique suas conexões e tente novamente.'
      );
    } finally {
      setIsSubmittingEmail(false);
    }
  };

  // Reset / New OS
  const handleConfirmReset = () => {
    setFormData(initialFormData);
    setErrors({});
    clearDraft();
    setLastSavedAt(null);
    addToast('info', 'Formulário Reiniciado', 'Todos os campos e anexos foram limpos para uma nova O.S.');
  };

  return (
    <div className="min-h-screen bg-[#f4f7fb] text-[#1f2937] flex flex-col font-sans selection:bg-[#0b5cab] selection:text-white">
      <NotificationToast notifications={notifications} onDismiss={dismissToast} />

      {/* Corporate Header */}
      <Header lastSavedAt={lastSavedAt} onSaveDraft={handleSaveDraft} />

      {/* Main Content Area */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        {/* Progress Bar Component */}
        <ProgressBar formData={formData} />

        {/* Form Sections */}
        <form onSubmit={(e) => e.preventDefault()} noValidate>
          {/* Section 1: Identificação */}
          <FormSection1 formData={formData} errors={errors} onChange={handleChange} />

          {/* Section 2: Instalação */}
          <FormSection2 formData={formData} errors={errors} onChange={handleChange} />

          {/* Section 3: Vaporizador e Equipamentos */}
          <FormSection3 formData={formData} errors={errors} onChange={handleChange} />

          {/* Section 4: Observações */}
          <FormSection4 formData={formData} errors={errors} onChange={handleChange} />

          {/* Section 5: Anexos */}
          <FormSection5
            formData={formData}
            onAddAttachments={handleAddAttachments}
            onRemoveAttachment={handleRemoveAttachment}
          />
        </form>
      </main>

      {/* Sticky Bottom Action Bar */}
      <ActionBar
        onSaveDraft={handleSaveDraft}
        onPreview={() => setIsPreviewOpen(true)}
        onGeneratePDF={handleGeneratePDF}
        onSubmitEmail={handleSubmitEmail}
        onNewOS={() => setIsResetConfirmOpen(true)}
        isGeneratingPDF={isGeneratingPDF}
        isSubmittingEmail={isSubmittingEmail}
      />

      {/* PDF Preview Modal */}
      <PDFPreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        formData={formData}
        onDownloadPDF={handleGeneratePDF}
      />

      {/* Reset Confirmation Modal */}
      <ConfirmModal
        isOpen={isResetConfirmOpen}
        onClose={() => setIsResetConfirmOpen(false)}
        onConfirm={handleConfirmReset}
        title="Iniciar Nova Ordem de Serviço?"
        message="Esta ação irá apagar todos os dados digitados e remover os arquivos anexados atualmente. Deseja continuar?"
        confirmLabel="Sim, iniciar nova O.S."
      />
    </div>
  );
}
