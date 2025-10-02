# Universal AI Agent - Usage Guide

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ installed
- At least one AI provider API key (OpenAI, Anthropic, Google, or Grok)

### Setup
```bash
# Install dependencies
npm install

# Copy environment template
cp env.example .env

# Edit .env and add your API keys
# You only need to add keys for providers you want to use
```

---

## 💬 Interactive Terminal CLI

The CLI provides a full-featured chat interface in your terminal.

### Start the CLI
```bash
npm run cli
```

### Features
- **Interactive Chat**: Type messages and get instant responses
- **Provider Switching**: Change AI providers without restarting
- **Conversation History**: Maintains context throughout your session
- **Token Usage**: See token consumption for each response

### CLI Commands

| Command | Description | Example |
|---------|-------------|---------|
| `/help` | Show all commands | `/help` |
| `/providers` | List available providers | `/providers` |
| `/models` | List models for current provider | `/models` |
| `/switch <provider>` | Switch AI provider | `/switch anthropic` |
| `/model <name>` | Change model | `/model gpt-4` |
| `/status` | Show current config | `/status` |
| `/clear` | Clear conversation history | `/clear` |
| `/reset` | Reset and choose new provider | `/reset` |
| `/exit` or `/quit` | Exit the application | `/exit` |

### Example Session
```
$ npm run cli

╔══════════════════════════════════════════════════════════════╗
║           🤖 Universal AI Agent - Interactive CLI           ║
╚══════════════════════════════════════════════════════════════╝

🔧 Provider Status:
  ✅ openai
  ✅ anthropic
  ✅ google
  ❌ grok

Select provider (openai/anthropic/google): openai
✅ Connected to openai using model: gpt-4-turbo-preview

> Hello! How does photosynthesis work?

🤖 openai:
Photosynthesis is the process by which plants convert light energy...

💰 Tokens: 156 (23 prompt + 133 completion)

> /switch anthropic
✅ Switched to anthropic using model: claude-3-5-sonnet-20241022

> Can you explain it more simply?

🤖 anthropic:
Think of photosynthesis as a plant's way of making food...

💰 Tokens: 142 (28 prompt + 114 completion)

> /exit
👋 Goodbye!
```

---

## 🌐 Web Interface

Beautiful browser-based chat interface with modern UI.

### Start the Web Server
```bash
npm run web
```

Then open your browser to: **http://localhost:3000**

### Features
- **Modern UI**: Clean, responsive design
- **Visual Provider Selection**: Click to choose your AI provider
- **Easy Switching**: Dropdown to change providers mid-conversation
- **Token Display**: See usage stats for each message
- **One-Click Clear**: Clear conversation with a button

### How to Use

1. **Start the server**: Run `npm run web`
2. **Open browser**: Navigate to `http://localhost:3000`
3. **Select provider**: Click on a provider card (green = configured)
4. **Start chatting**: Type your message and press Send or Enter
5. **Switch providers**: Use the dropdown in the header
6. **Clear history**: Click the 🗑️ Clear button

### API Endpoints

The web interface uses a REST API that you can integrate into your own applications:

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/status` | GET | Check provider configuration |
| `/api/init` | POST | Initialize agent session |
| `/api/chat` | POST | Send message to agent |
| `/api/switch` | POST | Switch provider/model |
| `/api/history/:sessionId` | GET | Get conversation history |
| `/api/clear/:sessionId` | POST | Clear conversation |
| `/api/models/:sessionId` | GET | List available models |

---

## 📦 Programmatic Usage (SDK)

Use the agent in your own TypeScript/JavaScript code.

### Basic Example
```typescript
import { UniversalAIAgent, ConfigManager } from './src/index.js';

// Create agent
const config = ConfigManager.createAgentConfig(
  'openai',
  'gpt-4-turbo-preview',
  'You are a helpful assistant.'
);

const agent = new UniversalAIAgent(config);

// Chat
const response = await agent.chat('Hello!');
console.log(response.content);
```

### Switch Providers
```typescript
// Switch to Anthropic
await agent.switchProvider(
  'anthropic',
  ConfigManager.getProviderConfig('anthropic')
);
await agent.switchModel('claude-3-5-sonnet-20241022');

const response = await agent.chat('Explain quantum computing');
console.log(response.content);
```

### Manage Conversation
```typescript
// Get history
const history = agent.getConversationHistory();
console.log(`${history.length} messages in history`);

// Clear history
agent.clearConversationHistory();

// Update system prompt
agent.updateSystemPrompt('You are a technical expert.');
```

### Custom Messages
```typescript
import { Message } from './src/index.js';

const messages: Message[] = [
  { role: 'system', content: 'You are a creative writer.' },
  { role: 'user', content: 'Write a haiku about AI.' }
];

const response = await agent.generateResponse(messages, {
  temperature: 0.9,
  maxTokens: 100
});
```

---

## 🔧 Configuration

### Environment Variables

```env
# OpenAI
OPENAI_API_KEY=sk-...
OPENAI_BASE_URL=https://api.openai.com/v1  # Optional
OPENAI_ORGANIZATION=org-...                 # Optional

# Anthropic
ANTHROPIC_API_KEY=sk-ant-...
ANTHROPIC_BASE_URL=https://api.anthropic.com  # Optional

# Google (Gemini)
GOOGLE_API_KEY=AIza...

# Grok (X.AI)
GROK_API_KEY=xai-...
GROK_BASE_URL=https://api.x.ai/v1  # Optional
```

### Configuration Options

```typescript
interface AgentConfig {
  provider: 'openai' | 'anthropic' | 'google' | 'grok';
  model: string;
  systemPrompt?: string;
  temperature?: number;      // 0.0 - 2.0
  maxTokens?: number;        // Max response length
  providerConfig: {
    apiKey: string;
    baseUrl?: string;
    organization?: string;
  };
}
```

### Check Configuration
```typescript
import { ConfigManager } from './src/index.js';

// Check which providers are configured
const status = ConfigManager.validateEnvironment();
console.log(status);
// { openai: true, anthropic: true, google: false, grok: false }

// Get default models
const models = ConfigManager.getDefaultModels();
console.log(models.openai);  // "gpt-4-turbo-preview"
```

---

## 🎯 Use Cases

### Compare Providers
Use the CLI or web interface to ask the same question to different providers and compare responses.

```bash
npm run cli
> Tell me a joke
> /switch anthropic
> Tell me a joke
> /switch google
> Tell me a joke
```

### Build Custom Applications
Integrate the SDK into your own applications:

```typescript
// Customer support bot
const agent = new UniversalAIAgent(
  ConfigManager.createAgentConfig(
    'anthropic',
    'claude-3-5-sonnet-20241022',
    'You are a helpful customer support agent for Acme Corp.'
  )
);

// Content generation
const writer = new UniversalAIAgent(
  ConfigManager.createAgentConfig(
    'openai',
    'gpt-4',
    'You are a professional content writer.',
    { temperature: 0.9 }
  )
);

// Code assistance
const coder = new UniversalAIAgent(
  ConfigManager.createAgentConfig(
    'grok',
    'grok-beta',
    'You are an expert programmer.'
  )
);
```

### Batch Processing
Process multiple queries in parallel:

```typescript
const questions = [
  'What is AI?',
  'Explain machine learning',
  'What is deep learning?'
];

const promises = questions.map(async (q) => {
  const agent = new UniversalAIAgent(config);
  return agent.chat(q);
});

const responses = await Promise.all(promises);
```

---

## 🐛 Troubleshooting

### Provider Not Configured
```
❌ Provider openai is not configured
```
**Solution**: Check that you've added the API key to your `.env` file.

### API Key Invalid
```
❌ OpenAI API error: Invalid API key
```
**Solution**: Verify your API key is correct and active.

### Port Already in Use
```
Error: Port 3000 is already in use
```
**Solution**: Change the port:
```bash
PORT=3001 npm run web
```

### Module Not Found
```
Cannot find module 'express'
```
**Solution**: Install dependencies:
```bash
npm install
```

---

## 📚 Examples

Run the included examples:

```bash
# Basic usage
npm run example:basic

# Advanced usage (provider comparison, batch processing, etc.)
npm run example:advanced
```

---

## 💡 Tips

1. **Start with CLI**: The CLI is the quickest way to test the agent
2. **Use Web for Demos**: The web interface is great for showing off
3. **SDK for Integration**: Use the SDK to build custom applications
4. **Compare Providers**: Try the same prompt on different providers
5. **Adjust Temperature**: Lower for factual, higher for creative responses
6. **Monitor Tokens**: Keep an eye on usage to manage costs

---

For more details, see the main [README.md](./README.md)
