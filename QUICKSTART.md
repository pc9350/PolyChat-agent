# 🚀 Quick Start Guide

## Choose Your Interface

### Option 1: Terminal CLI (Recommended for Beginners)
```bash
npm run cli
```
✅ **Best for**: Testing, learning, quick conversations
- Interactive chat in your terminal
- Easy provider switching
- Real-time feedback

### Option 2: Web Interface
```bash
npm run web
```
Then open: http://localhost:3000

✅ **Best for**: Demos, presentations, visual experience
- Beautiful modern UI
- Easy for non-technical users
- Great for showing to others

### Option 3: Use in Your Code
```bash
npm run example:basic
```
✅ **Best for**: Developers, custom integrations
- Full programmatic control
- Build your own applications
- Maximum flexibility

---

## First Time Setup (One Time Only)

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Add your API key**
   ```bash
   cp env.example .env
   ```
   Then edit `.env` and add at least ONE API key:
   ```env
   OPENAI_API_KEY=your_key_here
   # OR
   ANTHROPIC_API_KEY=your_key_here
   # OR
   GOOGLE_API_KEY=your_key_here
   # OR
   GROK_API_KEY=your_key_here
   ```

3. **Done!** Choose an option above to start.

---

## Getting API Keys

### OpenAI (GPT-4, GPT-3.5)
1. Go to: https://platform.openai.com/api-keys
2. Sign up or log in
3. Click "Create new secret key"
4. Copy and paste into `.env`

### Anthropic (Claude)
1. Go to: https://console.anthropic.com/
2. Sign up or log in
3. Navigate to API Keys
4. Create new key and copy to `.env`

### Google (Gemini)
1. Go to: https://makersuite.google.com/app/apikey
2. Sign in with Google
3. Create API key
4. Copy to `.env`

### Grok (X.AI)
1. Go to: https://x.ai/
2. Sign up for API access
3. Get your API key
4. Copy to `.env`

---

## Example Session

```bash
$ npm run cli

╔══════════════════════════════════════════════════════════════╗
║           🤖 Universal AI Agent - Interactive CLI           ║
╚══════════════════════════════════════════════════════════════╝

Available Providers: OpenAI | Anthropic | Google | Grok

🔧 Provider Status:
  ✅ openai
  ✅ anthropic
  ❌ google
  ❌ grok

Select provider (openai/anthropic): openai
✅ Connected to openai using model: gpt-4-turbo-preview

💬 Start chatting! (Type /help for commands)

> What's the weather like on Mars?

🤔 Thinking...

🤖 openai:

Mars has an extremely cold and dry climate. The average temperature
is about -63°C (-81°F), but can range from -140°C at the poles 
during winter to 20°C near the equator in summer...

💰 Tokens: 245 (18 prompt + 227 completion)

> /switch anthropic
✅ Switched to anthropic using model: claude-3-5-sonnet-20241022

> What about living there?

🤖 anthropic:

Living on Mars would be incredibly challenging. You'd need...

> /help
📖 Available Commands:
  /help              - Show this help message
  /providers         - List available providers
  ...

> /exit
👋 Goodbye!
```

---

## Need Help?

- 📖 Full documentation: [README.md](./README.md)
- 📚 Detailed usage guide: [USAGE.md](./USAGE.md)
- 💬 Try the CLI: `npm run cli`
- 🌐 Try the web: `npm run web`
- 🔍 Run examples: `npm run example:basic`

---

## Common Issues

**"No providers configured"**
→ Add at least one API key to `.env` file

**"Module not found"**
→ Run `npm install`

**"Port 3000 in use"**
→ Use different port: `PORT=3001 npm run web`

---

**You're ready to go! Pick an interface above and start chatting with AI!** 🎉
