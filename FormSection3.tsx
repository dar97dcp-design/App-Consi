import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { OSFormData } from '../types/os';

export interface PDFResult {
  blob: Blob;
  filename: string;
}

export async function generateOSPDF(formData: OSFormData): Promise<PDFResult> {
  const numeroOS = (formData.numeroOS || 'SEM_NUMERO').trim().replace(/[^a-zA-Z0-9]/g, '_');
  const cliente = (formData.cliente || 'CLIENTE').trim().replace(/[^a-zA-Z0-9]/g, '_');
  const dateStr = new Date().toISOString().slice(0, 10);
  const filename = `OS_${numeroOS}_${cliente}_${dateStr}.pdf`;

  // Create temporary container element in DOM for PDF capture
  const pdfContainer = document.createElement('div');
  pdfContainer.id = 'pdf-render-target';
  pdfContainer.style.position = 'absolute';
  pdfContainer.style.left = '-9999px';
  pdfContainer.style.top = '-9999px';
  pdfContainer.style.width = '794px'; // ~A4 width in px at 96dpi
  pdfContainer.style.backgroundColor = '#ffffff';
  pdfContainer.style.color = '#1f2937';
  pdfContainer.style.fontFamily = "'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
  pdfContainer.style.padding = '0';
  pdfContainer.style.boxSizing = 'border-box';

  const tanquesDisplay =
    formData.quantidadeTanques === 'Outra'
      ? `Outra (${formData.quantidadeTanquesOutro || '0'} tanques)`
      : formData.quantidadeTanques || 'Não informado';

  const vaporizadorModeloDisplay =
    formData.quantidadeVaporizadores === 'Não se aplica'
      ? 'Não se aplica'
      : formData.modeloVaporizador === 'Outra'
      ? `Outra: ${formData.modeloVaporizadorOutro || 'Não especificado'}`
      : formData.modeloVaporizador || 'Não informado';

  const vaporizadorCapacidadeDisplay =
    formData.quantidadeVaporizadores === 'Não se aplica'
      ? 'Não se aplica'
      : formData.capacidadeVaporizador || 'Não informado';

  const nowFormatted = `${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;

  const attachmentsListHTML =
    formData.attachments && formData.attachments.length > 0
      ? formData.attachments
          .map(
            (att, idx) => `
          <tr style="border-bottom: 1px solid #e5e7eb;">
            <td style="padding: 8px 12px; font-size: 13px;">${idx + 1}</td>
            <td style="padding: 8px 12px; font-size: 13px; font-weight: 600; color: #0b5cab;">${att.name}</td>
            <td style="padding: 8px 12px; font-size: 13px; color: #4b5563;">${att.type || att.extension.toUpperCase()}</td>
            <td style="padding: 8px 12px; font-size: 13px; color: #4b5563; text-align: right;">${att.formattedSize}</td>
          </tr>`
          )
          .join('')
      : `<tr><td colspan="4" style="padding: 12px; font-size: 13px; color: #667085; text-align: center; font-style: italic;">Nenhum anexo incluído nesta ordem.</td></tr>`;

  pdfContainer.innerHTML = `
    <div style="padding: 40px; box-sizing: border-box; background: #ffffff;">
      <!-- HEADER CORPORATIVO CONSIGAZ -->
      <div style="border-bottom: 3px solid #0b5cab; padding-bottom: 16px; margin-bottom: 24px;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start;">
          <div>
            <h1 style="margin: 0; color: #0b5cab; font-size: 28px; font-weight: 800; letter-spacing: -0.5px;">CONSIGAZ</h1>
            <p style="margin: 4px 0 0; color: #083f76; font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;">PROJETO CORPORATIVO – REGISTRO DE O.S. DE GLP</p>
          </div>
          <div style="text-align: right;">
            <div style="display: inline-block; background-color: #eaf3fb; border: 1px solid #0b5cab; color: #0b5cab; font-weight: 700; font-size: 14px; padding: 6px 14px; border-radius: 6px;">
              O.S. Nº ${formData.numeroOS || '---'}
            </div>
            <div style="font-size: 11px; color: #667085; margin-top: 6px;">
              Data de emissão: ${nowFormatted}
            </div>
          </div>
        </div>
      </div>

      <!-- SEÇÃO 1: IDENTIFICAÇÃO -->
      <div style="margin-bottom: 24px; page-break-inside: avoid;">
        <div style="background-color: #f4f7fb; border-left: 4px solid #0b5cab; padding: 8px 14px; margin-bottom: 12px;">
          <h2 style="margin: 0; font-size: 15px; color: #083f76; font-weight: 700; text-transform: uppercase;">1. Identificação da Ordem de Serviço</h2>
        </div>
        <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
          <tr>
            <td colspan="2" style="padding: 8px; vertical-align: top; border: 1px solid #cfd8e3; background-color: #fafbfc;">
              <strong style="color: #667085; font-size: 11px; text-transform: uppercase; display: block;">Data do Preenchimento do Relatório:</strong>
              <span style="color: #1f2937; font-weight: 600; font-size: 14px;">${formData.dataPreenchimento || new Date().toLocaleDateString('pt-BR')}</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px; width: 50%; vertical-align: top; border: 1px solid #cfd8e3; background-color: #fafbfc;">
              <strong style="color: #667085; font-size: 11px; text-transform: uppercase; display: block;">Responsável pela Abertura:</strong>
              <span style="color: #1f2937; font-weight: 600; font-size: 14px;">${formData.responsavelAbertura || '---'}${formData.emailResponsavelAbertura ? ` <br><span style="font-size: 12px; font-weight: normal; color: #475467;">E-mail: ${formData.emailResponsavelAbertura}</span>` : ''}</span>
            </td>
            <td style="padding: 8px; width: 50%; vertical-align: top; border: 1px solid #cfd8e3; background-color: #fafbfc;">
              <strong style="color: #667085; font-size: 11px; text-transform: uppercase; display: block;">Nº O.S. do Projeto:</strong>
              <span style="color: #1f2937; font-weight: 600; font-size: 14px;">${formData.numeroOS || '---'}${formData.numeroOSVisita ? ` (Visita: ${formData.numeroOSVisita})` : ''}</span>
            </td>
          </tr>
          <tr>
            <td colspan="2" style="padding: 8px; vertical-align: top; border: 1px solid #cfd8e3; background-color: #fafbfc;">
              <strong style="color: #667085; font-size: 11px; text-transform: uppercase; display: block;">Nome do Cliente:</strong>
              <span style="color: #1f2937; font-weight: 600; font-size: 14px;">${formData.cliente || '---'}</span>
            </td>
          </tr>
          <tr>
            <td colspan="2" style="padding: 8px; vertical-align: top; border: 1px solid #cfd8e3; background-color: #fafbfc;">
              <strong style="color: #667085; font-size: 11px; text-transform: uppercase; display: block;">Endereço do Cliente:</strong>
              <span style="color: #1f2937; font-size: 13px;">${formData.enderecoCliente || '---'}</span>
            </td>
          </tr>
        </table>
      </div>

      <!-- SEÇÃO 2: CONFIGURAÇÃO DA INSTALAÇÃO -->
      <div style="margin-bottom: 24px; page-break-inside: avoid;">
        <div style="background-color: #f4f7fb; border-left: 4px solid #0b5cab; padding: 8px 14px; margin-bottom: 12px;">
          <h2 style="margin: 0; font-size: 15px; color: #083f76; font-weight: 700; text-transform: uppercase;">2. Configuração da Instalação</h2>
        </div>
        <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
          <tr>
            <td colspan="2" style="padding: 8px; border: 1px solid #cfd8e3; background-color: #fafbfc;">
              <strong style="color: #667085; font-size: 11px; text-transform: uppercase; display: block;">Quantidade de Tanques:</strong>
              <span style="color: #1f2937; font-weight: 600;">${tanquesDisplay}</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #cfd8e3; background-color: #fafbfc;">
              <strong style="color: #667085; font-size: 11px; text-transform: uppercase; display: block;">Modelo do Tanque:</strong>
              <span style="color: #1f2937; font-weight: 600;">${formData.modeloTanque || '---'}</span>
            </td>
            <td style="padding: 8px; border: 1px solid #cfd8e3; background-color: #fafbfc;">
              <strong style="color: #667085; font-size: 11px; text-transform: uppercase; display: block;">Orientação do Tanque:</strong>
              <span style="color: #1f2937; font-weight: 600;">${formData.orientacaoTanque || '---'}</span>
            </td>
          </tr>
        </table>
      </div>

      <!-- SEÇÃO 3: VAPORIZADOR E EQUIPAMENTOS COMPLEMENTARES -->
      <div style="margin-bottom: 24px; page-break-inside: avoid;">
        <div style="background-color: #f4f7fb; border-left: 4px solid #0b5cab; padding: 8px 14px; margin-bottom: 12px;">
          <h2 style="margin: 0; font-size: 15px; color: #083f76; font-weight: 700; text-transform: uppercase;">3. Vaporizador e Equipamentos Complementares</h2>
        </div>
        <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
          <tr>
            <td style="padding: 8px; width: 50%; border: 1px solid #cfd8e3; background-color: #fafbfc;">
              <strong style="color: #667085; font-size: 11px; text-transform: uppercase; display: block;">Quantidade de Vaporizadores:</strong>
              <span style="color: #1f2937; font-weight: 600;">${formData.quantidadeVaporizadores || 'Não informado'}</span>
            </td>
            <td style="padding: 8px; width: 50%; border: 1px solid #cfd8e3; background-color: #fafbfc;">
              <strong style="color: #667085; font-size: 11px; text-transform: uppercase; display: block;">Modelo do Vaporizador:</strong>
              <span style="color: #1f2937; font-weight: 600;">${vaporizadorModeloDisplay}</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #cfd8e3; background-color: #fafbfc;">
              <strong style="color: #667085; font-size: 11px; text-transform: uppercase; display: block;">Capacidade do Vaporizador:</strong>
              <span style="color: #1f2937; font-weight: 600;">${vaporizadorCapacidadeDisplay}</span>
            </td>
            <td style="padding: 8px; border: 1px solid #cfd8e3; background-color: #fafbfc;">
              <strong style="color: #667085; font-size: 11px; text-transform: uppercase; display: block;">Pit Stop:</strong>
              <span style="color: #1f2937; font-weight: 600;">${formData.pitStop || 'Não informado'}</span>
            </td>
          </tr>
          <tr>
            <td colspan="2" style="padding: 8px; border: 1px solid #cfd8e3; background-color: #fafbfc;">
              <strong style="color: #667085; font-size: 11px; text-transform: uppercase; display: block;">Gerador de Água Quente (AQA) (Modelo / Capacidade):</strong>
              <span style="color: #1f2937;">${formData.aquecedorAgua || 'Não informado'}</span>
            </td>
          </tr>
        </table>
      </div>

      <!-- SEÇÃO 4: OBSERVAÇÕES -->
      <div style="margin-bottom: 24px; page-break-inside: avoid;">
        <div style="background-color: #f4f7fb; border-left: 4px solid #0b5cab; padding: 8px 14px; margin-bottom: 12px;">
          <h2 style="margin: 0; font-size: 15px; color: #083f76; font-weight: 700; text-transform: uppercase;">4. Outras Considerações e Observações</h2>
        </div>
        <div style="padding: 12px; border: 1px solid #cfd8e3; background-color: #fafbfc; border-radius: 4px; font-size: 13px; min-height: 80px; white-space: pre-wrap; word-break: break-word; color: #1f2937;">
          ${formData.observacoes ? formData.observacoes.replace(/\n/g, '<br/>') : 'Nenhuma observação informada.'}
        </div>
      </div>

      <!-- SEÇÃO 5: ANEXOS REGISTRADOS -->
      <div style="margin-bottom: 30px; page-break-inside: avoid;">
        <div style="background-color: #f4f7fb; border-left: 4px solid #0b5cab; padding: 8px 14px; margin-bottom: 12px;">
          <h2 style="margin: 0; font-size: 15px; color: #083f76; font-weight: 700; text-transform: uppercase;">5. Anexos para Elaboração do Projeto (${formData.attachments?.length || 0}/5)</h2>
        </div>
        <table style="width: 100%; border-collapse: collapse; font-size: 13px; border: 1px solid #cfd8e3;">
          <thead>
            <tr style="background-color: #eaf3fb; color: #083f76; text-align: left;">
              <th style="padding: 8px 12px; width: 40px;">#</th>
              <th style="padding: 8px 12px;">Nome do Arquivo</th>
              <th style="padding: 8px 12px;">Tipo</th>
              <th style="padding: 8px 12px; text-align: right;">Tamanho</th>
            </tr>
          </thead>
          <tbody>
            ${attachmentsListHTML}
          </tbody>
        </table>
      </div>

      <!-- FOOTER CORPORATIVO -->
      <div style="border-top: 1px solid #cfd8e3; padding-top: 12px; margin-top: 20px; display: flex; justify-content: space-between; align-items: center; font-size: 11px; color: #667085;">
        <div>
          <strong>Documento gerado pelo sistema de Registro de O.S. — CONSIGAZ</strong>
        </div>
        <div>
          Página 1 de 1
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(pdfContainer);

  try {
    const canvas = await html2canvas(pdfContainer, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const imgWidth = 210; // A4 width in mm
    const pageHeight = 297; // A4 height in mm
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;

    while (heightLeft > 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }

    const pdfBlob = pdf.output('blob');
    document.body.removeChild(pdfContainer);

    return {
      blob: pdfBlob,
      filename,
    };
  } catch (err) {
    console.error('Erro na geração do PDF via canvas:', err);
    if (document.body.contains(pdfContainer)) {
      document.body.removeChild(pdfContainer);
    }
    throw err;
  }
}

export function downloadPDFFile(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
