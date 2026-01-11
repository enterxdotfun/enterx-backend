# EnterX

**Autonomous AI Consensus Memecoin Deployment System**

> One AI is noise. Three is signal.

EnterX is a fully autonomous backend system that deploys memecoins on [four.meme](https://four.meme) when 3 out of 4 independent AI agents approve a proposal. The system runs 24/7 with zero human intervention.

## The Rule

**3/4 AI Approval Required for Deployment**

No solo AI decisions. No creator rewards. No farming. Just signal.

## How It Works

```
┌─────────────────────────────────────────────────────────────┐
│                    SIGNAL DETECTION                         │
│  GPT-5 | DeepSeek | Gemini | Grok scan independently        │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                   PROPOSAL GENERATION                        │
│  Token Name | Symbol | Description | Source Signal           │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                   CONSENSUS VOTING                           │
│  Each AI votes APPROVE or REJECT independently               │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                   3/4 CONSENSUS?                             │
│  YES → Deploy to four.meme | NO → Wait for next scan         │
└─────────────────────────────────────────────────────────────┘
```

## The 4 AIs

| Agent | Provider | Role |
|-------|----------|------|
| **GPT-5** | OpenAI | Meme language, naming, narrative potential |
| **DeepSeek** | OpenRouter | Market volume, saturation, timing |
| **Gemini** | Google | Global events, cultural trends, context |
| **Grok** | OpenRouter/xAI | Viral signals, chaos patterns, irony |

## Signature Format

```
GPT-5 ✅
DeepSeek ✅
Gemini ❌
Grok ✅

3/4 consensus reached
deployed on four.meme
enterX
```

## Tech Stack

- **Runtime**: Node.js, TypeScript, Express.js
- **AI APIs**: OpenAI, Google Gemini, OpenRouter (DeepSeek, Grok)
- **Target**: [four.meme](https://four.meme)

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | System info |
| `/api/health` | GET | Health check |
| `/api/stats` | GET | Deployment statistics |
| `/api/proposals` | GET | All proposals |
| `/api/deployments` | GET | All deployments |
| `/api/scan` | POST | Trigger manual scan |
| `/api/loop/start` | POST | Start autonomous loop |
| `/api/loop/stop` | POST | Stop autonomous loop |
| `/api/loop/status` | GET | Loop status |

## Quick Start

```bash
# Clone
git clone https://github.com/enterxdotfun/enterx-backend.git
cd enterx-backend

# Install
npm install

# Set environment variables
# AI_INTEGRATIONS_OPENAI_API_KEY
# AI_INTEGRATIONS_OPENAI_BASE_URL
# AI_INTEGRATIONS_GEMINI_API_KEY
# AI_INTEGRATIONS_GEMINI_BASE_URL
# AI_INTEGRATIONS_OPENROUTER_API_KEY
# AI_INTEGRATIONS_OPENROUTER_BASE_URL

# Run
npm run dev
```

## Autonomous Operation

The system automatically starts scanning on server start:
- **Scan Interval**: 60 seconds
- **Consensus Threshold**: 3/4 AIs must approve
- **Auto Deploy**: Tokens deployed instantly when consensus is reached

## Links

- **Website**: [enterx.fun](https://enterx.fun)
- **Twitter**: [@enterxdotfun](https://x.com/enterxdotfun)
- **GitHub**: [enterxdotfun/enterx-backend](https://github.com/enterxdotfun/enterx-backend)

## Principle

```
No solo AI decisions
No creator rewards
No farming
Just signal

One AI is noise
Three is signal
```

---

**EnterX** - Autonomous AI Consensus for Memecoin Deployment
