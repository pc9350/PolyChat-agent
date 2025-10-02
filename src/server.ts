import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { UniversalAIAgent, ConfigManager, Provider, Message } from './index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface ChatRequest {
  message: string;
  provider: Provider;
  model: string;
  conversationHistory?: Message[];
  systemPrompt?: string;
}

interface SwitchProviderRequest {
  provider: Provider;
  model?: string;
}

const app: Express = express();
const PORT = process.env.PORT || 3000;

// Store agent instances per session (in production, use proper session management)
const agentSessions = new Map<string, UniversalAIAgent>();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Get environment status
app.get('/api/status', (req: Request, res: Response) => {
  try {
    const envStatus = ConfigManager.validateEnvironment();
    const defaultModels = ConfigManager.getDefaultModels();
    const providers = UniversalAIAgent.getSupportedProviders();

    res.json({
      success: true,
      providers: providers.map(provider => ({
        name: provider,
        configured: envStatus[provider],
        defaultModel: defaultModels[provider],
      })),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// Initialize or get agent
app.post('/api/init', (req: Request, res: Response) => {
  try {
    const { provider, model, systemPrompt } = req.body as {
      provider: Provider;
      model?: string;
      systemPrompt?: string;
    };

    const envStatus = ConfigManager.validateEnvironment();
    if (!envStatus[provider]) {
      return res.status(400).json({
        success: false,
        error: `Provider ${provider} is not configured. Please set up your API key.`,
      });
    }

    const defaultModels = ConfigManager.getDefaultModels();
    const selectedModel = model || defaultModels[provider];

    const config = ConfigManager.createAgentConfig(
      provider,
      selectedModel,
      systemPrompt || 'You are a helpful AI assistant. Provide clear, concise, and accurate responses.'
    );

    const agent = new UniversalAIAgent(config);
    const sessionId = Date.now().toString();
    agentSessions.set(sessionId, agent);

    res.json({
      success: true,
      sessionId,
      provider,
      model: selectedModel,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// Chat endpoint
app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const { sessionId, message } = req.body as {
      sessionId: string;
      message: string;
    };

    if (!sessionId || !agentSessions.has(sessionId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid session. Please initialize first.',
      });
    }

    const agent = agentSessions.get(sessionId)!;
    const response = await agent.chat(message);

    res.json({
      success: true,
      response: response.content,
      usage: response.usage,
      model: response.model,
      provider: response.provider,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// Switch provider endpoint
app.post('/api/switch', async (req: Request, res: Response) => {
  try {
    const { sessionId, provider, model } = req.body as {
      sessionId: string;
      provider: Provider;
      model?: string;
    };

    if (!sessionId || !agentSessions.has(sessionId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid session. Please initialize first.',
      });
    }

    const envStatus = ConfigManager.validateEnvironment();
    if (!envStatus[provider]) {
      return res.status(400).json({
        success: false,
        error: `Provider ${provider} is not configured.`,
      });
    }

    const agent = agentSessions.get(sessionId)!;
    const providerConfig = ConfigManager.getProviderConfig(provider);
    await agent.switchProvider(provider, providerConfig);

    if (model) {
      await agent.switchModel(model);
    } else {
      const defaultModels = ConfigManager.getDefaultModels();
      await agent.switchModel(defaultModels[provider]);
    }

    res.json({
      success: true,
      provider,
      model: model || ConfigManager.getDefaultModels()[provider],
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// Get conversation history
app.get('/api/history/:sessionId', (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;

    if (!agentSessions.has(sessionId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid session.',
      });
    }

    const agent = agentSessions.get(sessionId)!;
    const history = agent.getConversationHistory();

    res.json({
      success: true,
      history,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// Clear conversation history
app.post('/api/clear/:sessionId', (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;

    if (!agentSessions.has(sessionId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid session.',
      });
    }

    const agent = agentSessions.get(sessionId)!;
    agent.clearConversationHistory();

    res.json({
      success: true,
      message: 'Conversation history cleared.',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// List available models
app.get('/api/models/:sessionId', async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;

    if (!agentSessions.has(sessionId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid session.',
      });
    }

    const agent = agentSessions.get(sessionId)!;
    const models = await agent.listAvailableModels();

    res.json({
      success: true,
      models,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// Serve the HTML page
app.get('*', (req: Request, res: Response) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.listen(PORT, () => {
  console.log('╔══════════════════════════════════════════════════════════════╗');
  console.log('║           🤖 Universal AI Agent - Web Interface             ║');
  console.log('╚══════════════════════════════════════════════════════════════╝');
  console.log('');
  console.log(`🚀 Server running at: http://localhost:${PORT}`);
  console.log('');
  console.log('📋 Available endpoints:');
  console.log(`   GET  /api/status       - Check provider configuration`);
  console.log(`   POST /api/init         - Initialize agent session`);
  console.log(`   POST /api/chat         - Send message to agent`);
  console.log(`   POST /api/switch       - Switch provider/model`);
  console.log('');
  console.log('💡 Open your browser and navigate to the URL above');
  console.log('');
});
