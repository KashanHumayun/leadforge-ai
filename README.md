# LeadForge AI

**AI-powered cold email generation engine for Germany/EU-first B2B outreach.**

A production-ready MVP that automatically generates personalized, placeholder-free cold emails using AI. Works with both cloud LLMs (OpenAI) and local models (Ollama).

---

## 🎯 What It Does

**Input:**
- Company domain (e.g., `https://example.com`)
- Prospect contact info (name, role, email)
- Sender profile (your name, company, role, website)

**Output:**
- Personalized cold email drafts with professional subject lines
- Auto-validation: removes placeholder text and retries if quality issues detected
- JSON format (easy to integrate with any backend/frontend)

**Example Output:**
```json
{
  "subject": "Exploring AI Solutions for Example GmbH",
  "body": "Dear Max,\n\nI've been following Example GmbH's work in the b2b_it_services sector with interest. LeadForge AI specializes in streamlining operational efficiency...\n\nWould 15 minutes of your time be feasible?\n\nSincerely,\nKashan Humayun"
}
```

---

## ✨ Features

- **Multi-LLM Support**: OpenAI (gpt-4o-mini) or Ollama (local models like Gemma3, Qwen3)
- **Quality Gate**: Auto-detects and retries emails with placeholders or sender issues
- **Production Prompts**: Hard rules to eliminate `[placeholders]` and sender confusion
- **Real Sender Identity**: Integrates actual sender profile (not guessed by model)
- **Comprehensive Logging**: Detailed step-by-step logs (fetching → enrichment → generation)
- **Easy Model Switching**: Pre-configured `.env` files for different setups
- **EU/Germany Focused**: Respectful, compliant tone optimized for German market

---

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Choose Your LLM Provider

**Option A: OpenAI (Cloud)**
```bash
cp .env.openai .env
# Add your OpenAI API key to .env
export OPENAI_API_KEY="sk-..."
```

**Option B: Ollama (Local - Recommended for Demo)**
```bash
# First, install Ollama: https://ollama.ai
# Then pull a model:
ollama pull gemma3:1b  # Fast, 1B params (recommended)
# or
ollama pull qwen3:4b   # Larger, better quality

# Then configure:
cp .env.gemma3 .env
# or
cp .env.qwen3 .env
```

### 3. Run the Demo

```bash
npm run demo
```

**Output:** Live logs + JSON with 2 generated cold emails

---

## 📋 Usage

### Command Line

```bash
# Run demo with mock data
npm run demo

# Test Ollama connectivity
npm run test:ollama

# Build TypeScript
npm run build
```

### Programmatic

```typescript
import { runPipeline } from "./src/engine/pipeline";
import { MockLeadSource } from "./src/engine/sources/mock.source";

const result = await runPipeline(
  {
    niche: "b2b_it_services",
    companyUrl: "https://example.com",
    sender: {
      senderName: "Kashan Humayun",
      senderCompany: "LeadForge AI",
      senderRole: "Founder",
      senderWebsite: "https://leadforge.ai"
    }
  },
  new MockLeadSource()
);

console.log(result.prospects[0].emailDraft);
```

---

## 🏗️ Architecture

### Pipeline Flow

```
Input (LeadInput)
    ↓
Fetch Prospects (LeadSource)
    ↓
Enrich Prospects (add context/notes)
    ↓
Generate Emails (LLMProvider)
    ↓
Quality Gate (detect placeholders/issues)
    ↓
Retry if Needed (stricter prompt)
    ↓
Output (PipelineResult with emailDrafts)
```

### Key Components

| Component | Purpose |
|-----------|---------|
| `LeadSource` | Fetches prospect data (Mock, LinkedIn scraper, database, etc.) |
| `LLMProvider` | Interfaces with LLMs (OpenAI, Ollama, Claude, etc.) |
| `Pipeline` | Orchestrates the full flow: fetch → enrich → generate → validate |
| `Quality Gate` | Detects placeholder text, retries with stricter prompts |
| `Logger` | Colored console output for debugging/monitoring |

### File Structure

```
leadforge-ai/
├── src/
│   ├── config/               # Configuration (env vars, LLM provider selection)
│   ├── engine/
│   │   ├── types.ts          # Core types (LeadInput, Prospect, EmailDraft)
│   │   ├── pipeline.ts       # Main orchestration logic
│   │   ├── sources/          # Data source implementations (Mock, LinkedIn, etc.)
│   │   ├── llm/              # LLM provider implementations (OpenAI, Ollama)
│   │   ├── enrich/           # Prospect enrichment logic
│   │   └── utils/            # Helpers (text, logger, quality gate)
│   ├── prompts/              # System & user prompts (plain text)
│   └── api/                  # Future: REST API endpoints
├── scripts/
│   ├── run-demo.ts           # Demo runner with mock prospects
│   └── test-ollama.ts        # Test Ollama connectivity
├── .env.example              # Template for environment variables
├── .env.openai               # Pre-configured for OpenAI
├── .env.gemma3               # Pre-configured for Gemma3:1b
├── .env.qwen3                # Pre-configured for Qwen3:4b
└── package.json              # Dependencies & scripts
```

---

## ⚙️ Configuration

### Environment Variables

```env
# LLM Provider: "openai" or "ollama"
LLM_PROVIDER=ollama

# For OpenAI:
OPENAI_API_KEY=sk-...

# For Ollama:
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=gemma3:1b
```

### Supported Models

**OpenAI:**
- `gpt-4o-mini` (default, fast & cheap)
- `gpt-4o` (better quality)
- `gpt-4-turbo`

**Ollama (Local):**
- `gemma3:1b` (fastest, 1B params, ~20s/email) ⭐ Recommended for demo
- `qwen3:4b` (balanced, 4B params, ~40s/email)
- `mistral` (larger, slower)
- Any Ollama-compatible model

---

## 🎓 How It Works

### Step 1: Sender Profile
You provide a `SenderProfile` with your name, company, role, website. This gets injected into the prompt so the LLM never confuses the sender with the prospect.

### Step 2: Prospect Input
You provide prospect data: company name, contact name, role, email, website.

### Step 3: Enrichment
Optional enrichment step adds context/notes about the prospect (e.g., recent news, industry signals).

### Step 4: LLM Generation
The system sends a carefully crafted prompt to the LLM with:
- System rules (hard constraints: no `[placeholders]`, no sender confusion)
- Sender profile (real identity)
- Prospect details
- Personalization notes

### Step 5: Quality Gate
Output is checked for:
- ✅ Valid JSON structure
- ✅ No `[...]` brackets
- ✅ No prospect name used as sender
- ✅ No generic "mention something" placeholder text

If issues found → **auto-retry** with stricter prompt.

### Step 6: Output
Clean JSON ready for:
- Database storage
- Email sending (SMTP/API)
- CSV export
- UI display

---

## 🧪 Testing

### Test Ollama Model

```bash
npm run test:ollama
```

Shows:
- Model connection status
- Response time
- Token usage
- Raw output quality

### Run Full Demo

```bash
npm run demo
```

Generates 2 cold emails with full pipeline logs.

---

## 🔄 Next Steps (Post-MVP)

- [ ] Real data sources: LinkedIn scraper, Apollo.io API, company databases
- [ ] REST API: POST `/generate` endpoint for programmatic access
- [ ] CSV export: Output cold emails to Excel/CSV
- [ ] A/B testing: Multiple email variants per prospect
- [ ] CRM integration: HubSpot, Salesforce sync
- [ ] Webhook triggers: Automatic email generation on new leads
- [ ] Fine-tuned models: Domain-specific LLM fine-tuning
- [ ] Multi-language support: Beyond German/EU
- [ ] Frontend dashboard: Web UI for non-technical users

---

## 📦 Tech Stack

- **Runtime**: Node.js + TypeScript
- **LLM Integration**: OpenAI SDK, native Fetch API (Ollama)
- **Validation**: Zod (schema validation)
- **Environment**: dotenv
- **Testing**: ts-node

---

## 📝 License

MIT

---

## 🤝 Contributing

This is an active MVP. Contributions welcome!

---

## 📞 Contact

**Founder:** Kashan Humayun  
**Website:** https://leadforge.ai  
**Email:** hello@leadforge.ai  
**GitHub:** https://github.com/KashanHumayun/leadforge-ai

---

## 🎯 For Triathlon Demo

**What to show:**
1. Run `npm run demo` → watch live logs
2. Check the generated JSON → clean, no placeholders
3. Point out sender name (real: "Kashan Humayun")
4. Show quality gate in action (retry logs if detected)
5. Switch `.env` files to show model switching (OpenAI ↔ Ollama)

**Key talking points:**
- ✅ Works with free local models (no API costs)
- ✅ Works with cloud LLMs (better quality, paid)
- ✅ Production-ready quality gates (no garbage output)
- ✅ EU/Germany optimized tone
- ✅ Real sender identity (not guessed)
- ✅ Extensible architecture (easy to add data sources, new models, etc.)

---
