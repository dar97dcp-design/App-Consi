# PROJETO CORPORATIVO – CONSIGAZ
## Registro de Órdenes de Servicio para proyectos de instalación de GLP

Esta es una aplicación web full-stack profesional para la gestión y registro de Órdenes de Servicio (O.S.) de proyectos de instalación de GLP para **CONSIGAZ**. Permite registrar datos técnicos, adjuntar archivos, guardar rascunhos, generar documentos PDF corporativos y enviar automáticamente toda la información con anexos por correo electrónico.

---

## 🏗️ Arquitectura y Tecnologías

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Lucide Icons, jsPDF & html2canvas.
- **Backend:** Node.js, Express, Multer (procesamiento multipart de archivos), Nodemailer (envío SMTP/Ethereal mail fallback), Rate-limiting, Helmet.
- **Generación de PDF:** Plantilla A4 vectorial renderizada dinámicamente con marca corporativa CONSIGAZ y fallback mediante `window.print()`.
- **Persistencia Local:** `localStorage` para almacenamiento de rascunhos en el dispositivo.

---

## ⚡ Guía de Instalación y Ejecución

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar variáveis de ambiente
cp .env.example .env

# 3. Iniciar o servidor em modo de desenvolvimento (Porta 3000)
npm run dev
```

Acesse no navegador: `http://localhost:3000`

---

## 📧 Configuração de E-mail (SMTP)

A aplicação utiliza as variáveis no arquivo `.env` para disparo de e-mails.

### Arquivo `.env.example`:
```env
PORT=3000

# Configuração SMTP
SMTP_HOST=smtp.office365.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=seu_usuario@empresa.com
SMTP_PASS=sua_senha_ou_senha_de_app

# Remetente e Destinatários
MAIL_FROM="CONSIGAZ - Registro de O.S. <seu_usuario@empresa.com>"
MAIL_TO=projetos@empresa.com
MAIL_CC=
MAIL_BCC=

MAX_FILE_SIZE_MB=25
MAX_FILES=5
```

### Configuração Microsoft 365 (Office 365):
- **SMTP_HOST:** `smtp.office365.com`
- **SMTP_PORT:** `587`
- **SMTP_SECURE:** `false`
- **Nota:** Certifique-se de ativar a permissão *Authenticated SMTP* na caixa postal do Microsoft 365.

### Configuração Gmail Corporativo:
- **SMTP_HOST:** `smtp.gmail.com`
- **SMTP_PORT:** `587`
- **SMTP_SECURE:** `false`
- **Nota:** Crie uma **Senha de App** em *Gerenciar Conta do Google > Segurança > Verificação em duas etapas > Senhas de app*.

---

## 📋 Checklist de Testes Recomendados

1. **Campos Obrigatórios:** Deixar campos em branco e clicar em "Enviar por E-mail" para testar o destaque em vermelho e rolagem automática.
2. **Campos Condicionais:**
   - Selecionar "Outra" em *Sentido da Instalação* para exibir o campo especificação.
   - Selecionar "Outra" em *Quantidade de Tanques* para exibir o número customizado.
   - Selecionar "Não se aplica" no *Vaporizador* para verificar o bloqueio automático dos modelos e capacidade.
3. **Anexos:**
   - Arrastar até 5 arquivos e validar o limite máximo.
   - Remover um anexo e adicionar outro.
4. **PDF e Rascunho:**
   - Clicar em "Visualizar" para checar o documento A4.
   - Clicar em "Gerar PDF" e verificar o download do arquivo `OS_[numero]_[cliente]_[data].pdf`.
   - Clicar em "Salvar Rascunho", recarregar a página e confirmar a recuperação automática.
