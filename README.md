# 🤖 Universal AI Agent

> A flexible TypeScript agent that works with OpenAI, Anthropic, Google (Gemini), and Grok through a unified interface.

**Three ways to use:**
- 🖥️ **Terminal CLI** - Interactive chat in your terminal
- 🌐 **Web Interface** - Beautiful browser-based UI
- 📦 **SDK** - Use in your own code

Switch between providers seamlessly while maintaining conversation context!

## Features

- 🔄 **Provider Switching**: Dynamically switch between AI providers
- 🎯 **Model Flexibility**: Use any model from supported providers
- 💬 **Conversation Management**: Built-in conversation history and context
- ⚙️ **Configuration Management**: Easy setup with environment variables
- 🛡️ **Type Safety**: Full TypeScript support with Zod validation
- 🚀 **Performance**: Parallel processing and efficient API usage
- 🔧 **Extensible**: Easy to add new providers

## Supported Providers

- **OpenAI**: GPT-5 Nano, GPT-3.5, and all chat models
- **Anthropic**: Claude 3.5 Sonnet, Claude 3 Opus, Haiku
- **Google**: Gemini 1.5 Pro, Gemini 1.5 Flash, Gemini Pro
- **Grok**: Grok Beta, Grok Vision Beta (X.AI)

## ⚡ Quick Start (30 seconds)

```bash
# 1. Install dependencies
npm install

# 2. Set up your API keys
cp env.example .env
# Edit .env and add at least one API key

# 3. Choose your interface:

# Option A: Terminal CLI (interactive chat) ⭐ Recommended
npm run cli

# Option B: Web Interface (browser-based)
npm run web
# Then open http://localhost:3000

# Option C: Use in your code
npm run example:basic
```

📖 **New to the project?** Check out [QUICKSTART.md](./QUICKSTART.md) for a step-by-step guide!  
📚 **Need detailed docs?** See [USAGE.md](./USAGE.md) for comprehensive usage instructions.  
🌟 **Explore features:** See [FEATURES.md](./FEATURES.md) for a complete feature list.

## Installation & Setup

### Installation

```bash
npm install
npm run build
```

### Environment Setup

Copy `env.example` to `.env` and add your API keys:

```bash
cp env.example .env
```

```env
OPENAI_API_KEY=your_openai_api_key_here
ANTHROPIC_API_KEY=your_anthropic_api_key_here
GOOGLE_API_KEY=your_google_api_key_here
GROK_API_KEY=your_grok_api_key_here
```

**Note:** You only need to configure the providers you want to use.

## Usage Options

The Universal AI Agent provides **three ways** to interact with AI models:

### 1. 🖥️ Interactive Terminal CLI

The easiest way to get started! Launch an interactive chat interface in your terminal:

```bash
npm run cli
```

**Features:**
- 💬 Interactive chat interface
- 🔄 Switch providers on the fly with `/switch <provider>`
- 📋 List available models with `/models`
- 🗑️ Clear conversation history with `/clear`
- 📊 View usage statistics

**Commands:**
- `/help` - Show all available commands
- `/providers` - List configured providers
- `/models` - Show available models
- `/switch <provider>` - Change AI provider
- `/model <name>` - Change model
- `/status` - Show current configuration
- `/clear` - Clear conversation
- `/exit` - Quit the CLI

**Example:**
```
> Hello! Can you help me understand quantum computing?
🤖 openai:
Quantum computing uses quantum mechanics principles...

> /switch anthropic
✅ Switched to anthropic using model: claude-3-5-sonnet-20241022

> Can you explain it differently?
🤖 anthropic:
Think of quantum computing as...
```

### 2. 🌐 Web Interface

Launch a beautiful web-based chat interface:

```bash
npm run web
```

Then open your browser to `http://localhost:3000`

**Features:**
- 🎨 Modern, responsive UI
- 🔄 Easy provider switching via dropdown
- 💬 Real-time chat interface
- 📊 Token usage display
- 🗑️ Clear conversation button
- 🎯 Visual provider selection

**Perfect for:**
- Visual chatting experience
- Demonstrations
- Non-technical users
- Multi-user scenarios

### 3. 📦 Programmatic Usage (SDK)

Use the agent directly in your code for custom integrations:

#### Basic Usage

```typescript
import { UniversalAIAgent, ConfigManager } from './src/index.js';

// Create an agent with OpenAI
const config = ConfigManager.createAgentConfig(
  'openai',
  'gpt-4-turbo-preview',
  'You are a helpful AI assistant.'
);

const agent = new UniversalAIAgent(config);

// Simple chat
const response = await agent.chat('What is the capital of France?');
console.log(response.content);

// Switch to Anthropic
await agent.switchProvider('anthropic', ConfigManager.getProviderConfig('anthropic'));
await agent.switchModel('claude-3-5-sonnet-20241022');

const claudeResponse = await agent.chat('Explain quantum computing.');
console.log(claudeResponse.content);

// Switch to Grok
await agent.switchProvider('grok', ConfigManager.getProviderConfig('grok'));
await agent.switchModel('grok-beta');

const grokResponse = await agent.chat('What makes you unique?');
console.log(grokResponse.content);
```

## Advanced Usage

### Provider Comparison

```typescript
const question = 'Write a haiku about AI';
const providers = ['openai', 'anthropic', 'google', 'grok'];

for (const provider of providers) {
  const config = ConfigManager.createAgentConfig(
    provider,
    ConfigManager.getDefaultModels()[provider]
  );
  
  const agent = new UniversalAIAgent(config);
  const response = await agent.chat(question);
  
  console.log(`${provider}: ${response.content}`);
}
```

### Custom Message Sequences

```typescript
import { Message } from './src/index.js';

const messages: Message[] = [
  { role: 'system', content: 'You are a creative writer.' },
  { role: 'user', content: 'Write a short story about time travel.' },
];

const response = await agent.generateResponse(messages, {
  temperature: 0.9,
  maxTokens: 500
});
```

### Dynamic Model Switching

```typescript
// Start with fast model for simple tasks
const agent = new UniversalAIAgent(config);
await agent.chat('What is 2+2?');

// Switch to powerful model for complex reasoning
await agent.switchModel('gpt-4-turbo-preview');
await agent.chat('Explain the theory of relativity.');
```

### Batch Processing

```typescript
const questions = [
  'What is the largest planet?',
  'Who wrote Hamlet?',
  'What is the speed of light?'
];

const promises = questions.map(question => {
  const batchAgent = new UniversalAIAgent(config);
  return batchAgent.chat(question);
});

const responses = await Promise.all(promises);
```

## API Reference

### UniversalAIAgent

#### Constructor
```typescript
new UniversalAIAgent(config: AgentConfig)
```

#### Methods

- `chat(message: string): Promise<AgentResponse>` - Send a message and get response
- `generateResponse(messages: Message[], config?: ModelConfig): Promise<AgentResponse>` - Generate response from custom messages
- `switchProvider(provider: Provider, config: ProviderConfig): Promise<void>` - Switch AI provider
- `switchModel(model: string): Promise<void>` - Switch model within current provider
- `listAvailableModels(): Promise<string[]>` - List available models
- `getConversationHistory(): Message[]` - Get conversation history
- `clearConversationHistory(): void` - Clear conversation history
- `updateSystemPrompt(prompt: string): void` - Update system prompt

### ConfigManager

#### Static Methods

- `createAgentConfig(provider, model, systemPrompt?, options?): AgentConfig` - Create agent configuration
- `getProviderConfig(provider: string): ProviderConfig` - Get provider configuration from environment
- `validateEnvironment(): {[key: string]: boolean}` - Check which providers are configured
- `getDefaultModels(): {[provider: string]: string}` - Get default models for each provider

## Running Examples

Explore different usage patterns:

```bash
# Interactive Terminal CLI
npm run cli

# Web Interface (opens on http://localhost:3000)
npm run web

# Basic SDK usage examples
npm run example:basic

# Advanced SDK usage examples
npm run example:advanced
```

## Error Handling

The agent includes comprehensive error handling:

```typescript
try {
  const response = await agent.chat('Hello!');
  console.log(response.content);
} catch (error) {
  if (error.message.includes('API key')) {
    console.log('Please check your API key configuration');
  } else {
    console.log('Unexpected error:', error.message);
  }
}
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Add your provider implementation in `src/providers/`
4. Update the types and factory
5. Add tests and examples
6. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Support

- Create an issue for bugs or feature requests
- Check the examples for common usage patterns
- Review the TypeScript types for full API documentation
