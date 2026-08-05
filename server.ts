import express from "express";
import path from "path";
import fs from "fs";
import multer from "multer";
import nodemailer from "nodemailer";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { createServer as createViteServer } from "vite";

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

// Ensure temporary upload directory exists
const tempDir = path.join(process.cwd(), "temp");
if (!fs.existsSync(tempDir)) {
  fs.mkdirSync(tempDir, { recursive: true });
}

// Security & Middlewares
app.use(helmet({
  contentSecurityPolicy: false, // Allowed for embedded preview & inline PDF elements
}));
app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Rate limiting for API endpoints
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: { ok: false, message: "Muitas requisições. Tente novamente mais tarde." },
});
app.use("/api/", limiter);

// Multer storage configuration for temporary files
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, tempDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const safeName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, "_");
    cb(null, `${uniqueSuffix}-${safeName}`);
  },
});

const maxFileSizeMB = process.env.MAX_FILE_SIZE_MB ? parseInt(process.env.MAX_FILE_SIZE_MB, 10) : 25;
const upload = multer({
  storage,
  limits: {
    fileSize: maxFileSizeMB * 1024 * 1024, // Configurable max size per file
  },
  fileFilter: (req, file, cb) => {
    // Allowed MIME types and extensions
    const allowedExtensions = [
      ".pdf", ".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx",
      ".jpg", ".jpeg", ".png", ".webp", ".dwg", ".dxf", ".zip"
    ];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedExtensions.includes(ext) || file.fieldname === "pdf") {
      cb(null, true);
    } else {
      cb(new Error(`Tipo de arquivo não permitido: ${ext}`));
    }
  },
});

// GET /api/health - Server health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    service: "consigaz-os-glp",
    timestamp: new Date().toISOString(),
  });
});

// Helper to clean up uploaded temporary files
const cleanupFiles = (files: Express.Multer.File[]) => {
  files.forEach((file) => {
    if (file.path && fs.existsSync(file.path)) {
      try {
        fs.unlinkSync(file.path);
      } catch (err) {
        console.error(`Erro ao remover arquivo temporário ${file.path}:`, err);
      }
    }
  });
};

// Helper to build Nodemailer Transporter
async function createTransporter() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (host && user && pass && user !== "usuario@empresa.com") {
    // Real SMTP setup
    return nodemailer.createTransport({
      host,
      port: process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT, 10) : 587,
      secure: process.env.SMTP_SECURE === "true",
      auth: { user, pass },
      tls: {
        rejectUnauthorized: false, // For internal/corporate SMTP certificates if self-signed
      },
    });
  } else {
    // Fallback: Use Ethereal test account for demonstration / development
    console.log("ℹ️ Configuração SMTP real não detectada em .env. Criando conta de teste Ethereal Mail...");
    const testAccount = await nodemailer.createTestAccount();
    return nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
  }
}

// POST /api/orders - Submit O.S. with attachments and PDF
app.post(
  "/api/orders",
  upload.fields([
    { name: "pdf", maxCount: 1 },
    { name: "anexos", maxCount: 5 },
  ]),
  async (req, res) => {
    const uploadedFiles: Express.Multer.File[] = [];

    try {
      // Collect all uploaded files for cleanup later
      if (req.files) {
        const filesObj = req.files as { [fieldname: string]: Express.Multer.File[] };
        if (filesObj.pdf) uploadedFiles.push(...filesObj.pdf);
        if (filesObj.anexos) uploadedFiles.push(...filesObj.anexos);
      }

      // Parse form payload JSON
      let payloadRaw = req.body.payload;
      if (!payloadRaw) {
        cleanupFiles(uploadedFiles);
        return res.status(400).json({ ok: false, message: "Dados da ordem de serviço não fornecidos." });
      }

      const osData = typeof payloadRaw === "string" ? JSON.parse(payloadRaw) : payloadRaw;

      // Basic backend validation
      if (
        !osData.responsavelAbertura ||
        !osData.numeroOS ||
        !osData.cliente ||
        !osData.enderecoCliente
      ) {
        cleanupFiles(uploadedFiles);
        return res.status(400).json({
          ok: false,
          message: "Campos obrigatórios de identificação não preenchidos.",
        });
      }

      const numeroOS = String(osData.numeroOS).trim();
      const cliente = String(osData.cliente).trim();

      // Format email template HTML
      const htmlBody = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: 'Segoe UI', Arial, sans-serif; color: #1f2937; background-color: #f4f7fb; margin: 0; padding: 20px; }
            .container { max-width: 680px; margin: 0 auto; background: #ffffff; border-radius: 8px; border: 1px solid #cfd8e3; overflow: hidden; }
            .header { background-color: #0b5cab; color: #ffffff; padding: 24px; text-align: center; }
            .header h1 { margin: 0; font-size: 22px; font-weight: 700; letter-spacing: 0.5px; }
            .header p { margin: 6px 0 0; font-size: 14px; opacity: 0.9; }
            .content { padding: 24px; }
            .badge { display: inline-block; background-color: #eaf3fb; color: #0b5cab; padding: 4px 12px; border-radius: 12px; font-weight: 600; font-size: 13px; margin-bottom: 16px; }
            .section { margin-bottom: 20px; padding-bottom: 16px; border-bottom: 1px solid #e5e7eb; }
            .section:last-child { border-bottom: none; }
            .section-title { font-size: 16px; color: #083f76; margin-top: 0; margin-bottom: 12px; font-weight: 600; border-left: 4px solid #0b5cab; padding-left: 8px; }
            .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
            .field { margin-bottom: 8px; }
            .label { font-size: 12px; color: #667085; text-transform: uppercase; font-weight: 600; margin-bottom: 2px; }
            .value { font-size: 14px; font-weight: 500; color: #1f2937; }
            .obs-box { background: #f8fafc; padding: 12px; border-radius: 6px; border: 1px solid #e2e8f0; font-size: 14px; white-space: pre-wrap; word-break: break-word; }
            .footer { background-color: #f8fafc; padding: 16px 24px; text-align: center; font-size: 12px; color: #667085; border-top: 1px solid #e2e8f0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>CONSIGAZ</h1>
              <p>PROJETO CORPORATIVO – REGISTRO DE O.S. DE GLP</p>
            </div>
            <div class="content">
              <span class="badge">O.S. Nº ${numeroOS}</span>
              
              <div class="section">
                <h2 class="section-title">1. Identificação da Ordem de Serviço</h2>
                <div class="field" style="margin-bottom: 8px;">
                  <div class="label">Data do Preenchimento</div>
                  <div class="value">${osData.dataPreenchimento || new Date().toLocaleDateString('pt-BR')}</div>
                </div>
                <div class="grid">
                  <div class="field">
                    <div class="label">Responsável pela Abertura</div>
                    <div class="value">${osData.responsavelAbertura}${osData.emailResponsavelAbertura ? ` (${osData.emailResponsavelAbertura})` : ''}</div>
                  </div>
                  <div class="field">
                    <div class="label">Nº O.S. do Projeto</div>
                    <div class="value">${numeroOS}${osData.numeroOSVisita ? ` (Visita: ${osData.numeroOSVisita})` : ''}</div>
                  </div>
                </div>
                <div class="field" style="margin-top: 8px;">
                  <div class="label">Nome do Cliente</div>
                  <div class="value">${cliente}</div>
                </div>
                <div class="field" style="margin-top: 8px;">
                  <div class="label">Endereço do Cliente</div>
                  <div class="value">${osData.enderecoCliente}</div>
                </div>
              </div>

              <div class="section">
                <h2 class="section-title">2. Configuração da Instalação</h2>
                <div class="grid">
                  <div class="field">
                    <div class="label">Quantidade de Tanques</div>
                    <div class="value">${osData.quantidadeTanques === 'Outra' ? `Outra (${osData.quantidadeTanquesOutro || 'Não informado'})` : osData.quantidadeTanques}</div>
                  </div>
                  <div class="field">
                    <div class="label">Modelo do Tanque</div>
                    <div class="value">${osData.modeloTanque}</div>
                  </div>
                  <div class="field">
                    <div class="label">Orientação do Tanque</div>
                    <div class="value">${osData.orientacaoTanque}</div>
                  </div>
                </div>
              </div>

              <div class="section">
                <h2 class="section-title">3. Vaporizador e Equipamentos</h2>
                <div class="grid">
                  <div class="field">
                    <div class="label">Vaporizadores</div>
                    <div class="value">${osData.quantidadeVaporizadores || 'Não informado'}</div>
                  </div>
                  <div class="field">
                    <div class="label">Modelo do Vaporizador</div>
                    <div class="value">${osData.quantidadeVaporizadores === 'Não se aplica' ? 'N/A' : (osData.modeloVaporizador === 'Outra' ? `Outra (${osData.modeloVaporizadorOutro || ''})` : (osData.modeloVaporizador || 'N/A'))}</div>
                  </div>
                  <div class="field">
                    <div class="label">Capacidade</div>
                    <div class="value">${osData.quantidadeVaporizadores === 'Não se aplica' ? 'N/A' : (osData.capacidadeVaporizador || 'N/A')}</div>
                  </div>
                  <div class="field">
                    <div class="label">Pit Stop</div>
                    <div class="value">${osData.pitStop || 'Não informado'}</div>
                  </div>
                </div>
                <div class="field" style="margin-top: 8px;">
                  <div class="label">Gerador de Água Quente (AQA)</div>
                  <div class="value">${osData.aquecedorAgua || 'Não informado'}</div>
                </div>
              </div>

              <div class="section">
                <h2 class="section-title">4. Observações e Considerações</h2>
                <div class="obs-box">${osData.observacoes ? osData.observacoes.replace(/\n/g, '<br/>') : 'Nenhuma observação informada.'}</div>
              </div>

              <div class="section">
                <h2 class="section-title">5. Resumo de Anexos</h2>
                <p style="font-size: 13px; color: #4b5563;">Total de anexos enviados: <strong>${uploadedFiles.filter(f => f.fieldname === 'anexos').length}</strong></p>
              </div>
            </div>
            <div class="footer">
              <p>Este e-mail foi gerado automaticamente pelo Sistema de Registro de O.S. — CONSIGAZ</p>
              <p>Data do envio: ${new Date().toLocaleString("pt-BR")}</p>
            </div>
          </div>
        </body>
        </html>
      `;

      // Build Mail Attachments list
      const attachmentsList = uploadedFiles.map((file) => {
        let filename = file.originalname;
        if (file.fieldname === "pdf") {
          const safeOS = numeroOS.replace(/[^a-zA-Z0-9]/g, "_");
          const safeCliente = cliente.replace(/[^a-zA-Z0-9]/g, "_");
          const dateStr = new Date().toISOString().slice(0, 10);
          filename = `OS_${safeOS}_${safeCliente}_${dateStr}.pdf`;
        }
        return {
          filename,
          path: file.path,
        };
      });

      // Prepare Nodemailer transport
      const transporter = await createTransporter();

      const mailOptions = {
        from: process.env.MAIL_FROM || '"CONSIGAZ - Registro de O.S." <projetos@consigaz.com.br>',
        to: process.env.MAIL_TO || "projetos@consigaz.com.br",
        cc: process.env.MAIL_CC || undefined,
        bcc: process.env.MAIL_BCC || undefined,
        subject: `Nova Ordem de Serviço — O.S. ${numeroOS} — ${cliente}`,
        html: htmlBody,
        attachments: attachmentsList,
      };

      const info = await transporter.sendMail(mailOptions);
      console.log("✅ E-mail enviado com sucesso. ID:", info.messageId);

      let previewUrl = null;
      if (nodemailer.getTestMessageUrl(info)) {
        previewUrl = nodemailer.getTestMessageUrl(info);
        console.log("🔗 Preview de e-mail Ethereal:", previewUrl);
      }

      // Cleanup temp files after send
      cleanupFiles(uploadedFiles);

      return res.status(200).json({
        ok: true,
        message: "Ordem de Serviço enviada com sucesso.",
        orderNumber: numeroOS,
        previewEmailUrl: previewUrl,
      });
    } catch (error: any) {
      console.error("❌ Erro ao processar envio de Ordem de Serviço:", error);
      cleanupFiles(uploadedFiles);
      return res.status(500).json({
        ok: false,
        message: error.message || "Não foi possível enviar a Ordem de Serviço.",
      });
    }
  }
);

// Setup Vite Development Server or Production Static Handler
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Servidor CONSIGAZ rodando na porta ${PORT}`);
  });
}

startServer();
