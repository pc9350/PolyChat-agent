# 🌟 Universal AI Agent - Features

## Three Usage Modes

### 1. 🖥️ Terminal CLI
**Command:** `npm run cli`

An interactive command-line interface for chatting with AI models.

**Features:**
- ✅ Real-time interactive chat
- ✅ Switch providers on the fly (`/switch`)
- ✅ View available models (`/models`)
- ✅ Clear conversation history (`/clear`)
- ✅ Token usage display
- ✅ Provider status indicators
- ✅ Command history
- ✅ Multi-line input support

**Perfect for:**
- Quick testing and experimentation
- Developers who prefer terminal interfaces
- Scripting and automation
- CI/CD pipelines

---

### 2. 🌐 Web Interface
**Command:** `npm run web` (opens on http://localhost:3000)

A modern, responsive web application for visual AI interactions.

**Features:**
- ✅ Beautiful gradient UI design
- ✅ Visual provider selection cards
- ✅ Dropdown provider switching
- ✅ Real-time message streaming
- ✅ Token usage display per message
- ✅ One-click conversation clearing
- ✅ Responsive design (mobile-friendly)
- ✅ Loading animations
- ✅ Error handling with user feedback

**Perfect for:**
- Demos and presentations
- Non-technical users
- Visual learners
- Team collaboration
- Customer-facing applications

---

### 3. 📦 SDK / Programmatic
**Import:** `import { UniversalAIAgent } from './src/index.js'`

A TypeScript SDK for integrating AI into your applications.

**Features:**
- ✅ Full TypeScript support with types
- ✅ Provider abstraction layer
- ✅ Conversation history management
- ✅ Dynamic provider switching
- ✅ Custom message sequences
- ✅ Configuration management
- ✅ Error handling
- ✅ Zod validation

**Perfect for:**
- Building custom applications
- Integrating into existing systems
- Batch processing
- Complex workflows
- Production applications

---

## Supported AI Providers

### OpenAI
- **Models:** GPT-4, GPT-4-turbo, GPT-3.5-turbo, and more
- **Strengths:** General purpose, coding, analysis
- **API:** https://platform.openai.com/

### Anthropic (Claude)
- **Models:** Claude 3.5 Sonnet, Claude 3 Opus, Claude 3 Haiku
- **Strengths:** Long context, safety, nuanced responses
- **API:** https://console.anthropic.com/

### Google (Gemini)
- **Models:** Gemini 1.5 Pro, Gemini 1.5 Flash, Gemini Pro
- **Strengths:** Multimodal, fast inference, Google integration
- **API:** https://makersuite.google.com/

### Grok (X.AI)
- **Models:** Grok Beta, Grok Vision Beta
- **Strengths:** Real-time information, X platform integration
- **API:** https://x.ai/

---

## Core Features

### Provider Management
- ✅ **Easy Switching:** Change providers without losing context
- ✅ **Model Selection:** Choose specific models per provider
- ✅ **Auto-configuration:** Environment variable based setup
- ✅ **Status Checking:** Validate which providers are configured

### Conversation Management
- ✅ **History Tracking:** Full conversation context maintained
- ✅ **Clear Function:** Reset conversations when needed
- ✅ **System Prompts:** Customize agent behavior
- ✅ **Message Export:** Access conversation history programmatically

### Configuration
- ✅ **Environment Variables:** Secure API key storage
- ✅ **Custom Base URLs:** Support for proxies and custom endpoints
- ✅ **Temperature Control:** Adjust creativity/randomness
- ✅ **Token Limits:** Set max response length
- ✅ **Organization IDs:** Multi-org support (OpenAI)

### Developer Experience
- ✅ **TypeScript First:** Full type safety and autocomplete
- ✅ **Error Handling:** Comprehensive error messages
- ✅ **Validation:** Zod schema validation
- ✅ **Documentation:** Extensive docs and examples
- ✅ **Testing:** Unit tests included

### Production Ready
- ✅ **Security:** No API keys in code
- ✅ **Error Recovery:** Graceful error handling
- ✅ **Logging:** Detailed error messages
- ✅ **Session Management:** Web interface session handling
- ✅ **CORS Support:** Cross-origin requests enabled

---

## Technical Specifications

### Architecture
```
┌─────────────────────────────────────────────────┐
│              User Interfaces                     │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐      │
│  │    CLI   │  │    Web   │  │    SDK   │      │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘      │
└───────┼─────────────┼─────────────┼─────────────┘
        │             │             │
        └─────────────┼─────────────┘
                      │
        ┌─────────────▼──────────────┐
        │    UniversalAIAgent        │
        │  (Core Agent Logic)        │
        └─────────────┬──────────────┘
                      │
        ┌─────────────▼──────────────┐
        │    Provider Factory        │
        └─────────────┬──────────────┘
                      │
        ┌─────────────┴──────────────┐
        │                            │
┌───────▼────────┐          ┌────────▼────────┐
│  OpenAIProvider│          │AnthropicProvider│
└────────────────┘          └─────────────────┘
        │                            │
┌───────▼────────┐          ┌────────▼────────┐
│ GoogleProvider │          │   GrokProvider  │
└────────────────┘          └─────────────────┘
```

### Stack
- **Language:** TypeScript (ES2022)
- **Runtime:** Node.js 18+
- **Web Framework:** Express
- **Validation:** Zod
- **Build Tool:** TypeScript Compiler (tsc)
- **Dev Tool:** tsx (TypeScript Execute)
- **Testing:** Jest

### API Clients
- **OpenAI:** `openai` npm package
- **Anthropic:** `@anthropic-ai/sdk`
- **Google:** `@google/generative-ai`
- **Grok:** OpenAI-compatible client

---

## Metrics & Usage

### Token Tracking
All interfaces show token usage:
- Prompt tokens
- Completion tokens
- Total tokens

### Performance
- Fast initialization (< 1s)
- Real-time streaming (web)
- Efficient memory usage
- Minimal dependencies

### Scalability
- Session-based architecture (web)
- Stateless API design
- Parallel request support
- Provider failover ready

---

## Extensibility

### Adding New Providers
1. Create provider class extending `BaseProvider`
2. Implement `generateResponse()` method
3. Add to `ProviderFactory`
4. Update types and configuration

### Custom Features
- Add middleware to web server
- Extend CLI commands
- Create custom agent behaviors
- Build plugins and extensions

---

## Security Features

✅ **No Hardcoded Keys:** All keys in environment variables  
✅ **Input Validation:** Zod schema validation  
✅ **Error Sanitization:** No sensitive data in errors  
✅ **CORS Protection:** Configurable CORS settings  
✅ **Session Isolation:** Web sessions are isolated  

---

## What's Next?

Planned features:
- [ ] Streaming responses in CLI
- [ ] Conversation export/import
- [ ] Multi-modal support (images, files)
- [ ] Rate limiting
- [ ] Caching layer
- [ ] Analytics dashboard
- [ ] More providers (Mistral, Cohere, etc.)
- [ ] Plugin system

---

## Comparison with Alternatives

| Feature | Universal AI Agent | LangChain | OpenAI SDK | Direct API |
|---------|-------------------|-----------|------------|------------|
| Multiple Providers | ✅ | ✅ | ❌ | ❌ |
| Terminal CLI | ✅ | ❌ | ❌ | ❌ |
| Web Interface | ✅ | ❌ | ❌ | ❌ |
| TypeScript Native | ✅ | ✅ | ✅ | N/A |
| Zero Config | ✅ | ❌ | ✅ | N/A |
| Provider Switching | ✅ | ⚠️ | ❌ | ❌ |
| Conversation Mgmt | ✅ | ✅ | ⚠️ | ❌ |
| Learning Curve | Low | High | Medium | High |

---

## License

MIT License - Use freely in personal and commercial projects.

---

**Ready to get started?** Choose your interface:
- 🖥️ Terminal: `npm run cli`
- 🌐 Web: `npm run web`
- 📦 Code: See [USAGE.md](./USAGE.md)
