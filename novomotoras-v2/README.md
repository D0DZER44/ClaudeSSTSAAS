# Apex Ops SST — novomotoras-v2

Versão fundida do projeto **novomotoras** (motor operacional funcional) com a camada visual do **ultimoapexcomtelaboa**.

- **Motor**: idêntico ao novomotoras (zustand store, engine de regras, calculations).
- **Visual**: tema escuro `#0b0f19`, accent purple `#7c3aed`, sidebar 260px, KPIs em cards com hover purple, gradiente de inteligência operacional.

## Rodar

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint     # tsc --noEmit
npm run build
```

Configure `GEMINI_API_KEY` em `.env.local` se for usar IA.
