import * as readline from 'readline';
import { UniversalAIAgent, ConfigManager, Provider } from './index.js';

class AgentCLI {
  private agent: UniversalAIAgent | null = null;
  private rl: readline.Interface;
  private currentProvider: Provider | null = null;
  private currentModel: string | null = null;

  constructor() {
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      prompt: '> ',
    });
  }

  private clearScreen() {
    console.clear();
  }

  private printBanner() {
    console.log('╔══════════════════════════════════════════════════════════════╗');
    console.log('║           🤖 Universal AI Agent - Interactive CLI           ║');
    console.log('╚══════════════════════════════════════════════════════════════╝');
    console.log('');
    console.log('Available Providers: OpenAI | Anthropic | Google | Grok');
    console.log('');
  }

  private printHelp() {
    console.log('\n📖 Available Commands:');
    console.log('  /help              - Show this help message');
    console.log('  /providers         - List available providers');
    console.log('  /models            - List available models for current provider');
    console.log('  /switch <provider> - Switch to a different provider');
    console.log('  /model <name>      - Switch to a different model');
    console.log('  /status            - Show current configuration');
    console.log('  /clear             - Clear conversation history');
    console.log('  /reset             - Reset and choose provider again');
    console.log('  /exit or /quit     - Exit the application');
    console.log('  Type anything else to chat with the AI\n');
  }

  private async selectProvider(): Promise<void> {
    const envStatus = ConfigManager.validateEnvironment();
    const availableProviders = Object.entries(envStatus)
      .filter(([_, configured]) => configured)
      .map(([provider]) => provider);

    if (availableProviders.length === 0) {
      console.log('❌ No providers configured! Please set up your API keys in .env file');
      console.log('   Copy env.example to .env and add your keys.\n');
      process.exit(1);
    }

    console.log('🔧 Provider Status:');
    Object.entries(envStatus).forEach(([provider, configured]) => {
      const status = configured ? '✅' : '❌';
      console.log(`  ${status} ${provider}`);
    });
    console.log('');

    const provider = await this.question(
      `Select provider (${availableProviders.join('/')}): `
    );

    if (!availableProviders.includes(provider.toLowerCase())) {
      console.log('❌ Invalid or unconfigured provider. Please try again.\n');
      return this.selectProvider();
    }

    this.currentProvider = provider.toLowerCase() as Provider;
    const defaultModels = ConfigManager.getDefaultModels();
    this.currentModel = defaultModels[this.currentProvider];

    const config = ConfigManager.createAgentConfig(
      this.currentProvider,
      this.currentModel,
      'You are a helpful AI assistant. Provide clear, concise, and accurate responses.'
    );

    this.agent = new UniversalAIAgent(config);
    console.log(`✅ Connected to ${this.currentProvider} using model: ${this.currentModel}\n`);
  }

  private question(prompt: string): Promise<string> {
    return new Promise((resolve) => {
      this.rl.question(prompt, (answer) => {
        resolve(answer.trim());
      });
    });
  }

  private async handleCommand(input: string): Promise<boolean> {
    const [command, ...args] = input.split(' ');
    const arg = args.join(' ');

    switch (command.toLowerCase()) {
      case '/help':
        this.printHelp();
        return true;

      case '/providers':
        console.log('\n📋 Supported Providers:');
        const providers = UniversalAIAgent.getSupportedProviders();
        const envStatus = ConfigManager.validateEnvironment();
        providers.forEach(provider => {
          const status = envStatus[provider] ? '✅' : '❌';
          const current = provider === this.currentProvider ? ' (current)' : '';
          console.log(`  ${status} ${provider}${current}`);
        });
        console.log('');
        return true;

      case '/models':
        if (!this.agent) {
          console.log('❌ No agent initialized\n');
          return true;
        }
        console.log('\n🔍 Fetching available models...');
        try {
          const models = await this.agent.listAvailableModels();
          console.log(`\n📋 Available models for ${this.currentProvider}:`);
          models.forEach(model => {
            const current = model === this.currentModel ? ' (current)' : '';
            console.log(`  • ${model}${current}`);
          });
          console.log('');
        } catch (error) {
          console.log(`❌ Error fetching models: ${error instanceof Error ? error.message : 'Unknown error'}\n`);
        }
        return true;

      case '/switch':
        if (!arg) {
          console.log('❌ Usage: /switch <provider>\n');
          return true;
        }
        try {
          const envStatus = ConfigManager.validateEnvironment();
          if (!envStatus[arg]) {
            console.log(`❌ Provider "${arg}" is not configured\n`);
            return true;
          }

          const provider = arg as Provider;
          const providerConfig = ConfigManager.getProviderConfig(provider);
          await this.agent?.switchProvider(provider, providerConfig);
          
          const defaultModels = ConfigManager.getDefaultModels();
          const model = defaultModels[provider];
          await this.agent?.switchModel(model);
          
          this.currentProvider = provider;
          this.currentModel = model;
          
          console.log(`✅ Switched to ${provider} using model: ${model}\n`);
        } catch (error) {
          console.log(`❌ Error switching provider: ${error instanceof Error ? error.message : 'Unknown error'}\n`);
        }
        return true;

      case '/model':
        if (!arg) {
          console.log('❌ Usage: /model <model-name>\n');
          return true;
        }
        try {
          await this.agent?.switchModel(arg);
          this.currentModel = arg;
          console.log(`✅ Switched to model: ${arg}\n`);
        } catch (error) {
          console.log(`❌ Error switching model: ${error instanceof Error ? error.message : 'Unknown error'}\n`);
        }
        return true;

      case '/status':
        console.log('\n📊 Current Configuration:');
        console.log(`  Provider: ${this.currentProvider}`);
        console.log(`  Model: ${this.currentModel}`);
        const history = this.agent?.getConversationHistory() || [];
        console.log(`  Messages in history: ${history.length}`);
        console.log('');
        return true;

      case '/clear':
        this.agent?.clearConversationHistory();
        console.log('✅ Conversation history cleared\n');
        return true;

      case '/reset':
        this.clearScreen();
        this.printBanner();
        await this.selectProvider();
        return true;

      case '/exit':
      case '/quit':
        console.log('\n👋 Goodbye!\n');
        return false;

      default:
        console.log(`❌ Unknown command: ${command}`);
        console.log('   Type /help for available commands\n');
        return true;
    }
  }

  private async chat(message: string): Promise<void> {
    if (!this.agent) {
      console.log('❌ No agent initialized\n');
      return;
    }

    try {
      console.log('\n🤔 Thinking...\n');
      const response = await this.agent.chat(message);
      
      console.log(`🤖 ${this.currentProvider}:\n`);
      console.log(response.content);
      
      if (response.usage) {
        console.log(`\n💰 Tokens: ${response.usage.totalTokens} (${response.usage.promptTokens} prompt + ${response.usage.completionTokens} completion)`);
      }
      console.log('');
    } catch (error) {
      console.log(`\n❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}\n`);
    }
  }

  async start(): Promise<void> {
    this.clearScreen();
    this.printBanner();
    
    await this.selectProvider();
    
    this.printHelp();
    console.log('💬 Start chatting! (Type /help for commands)\n');

    this.rl.prompt();

    this.rl.on('line', async (input) => {
      const trimmedInput = input.trim();

      if (!trimmedInput) {
        this.rl.prompt();
        return;
      }

      if (trimmedInput.startsWith('/')) {
        const shouldContinue = await this.handleCommand(trimmedInput);
        if (!shouldContinue) {
          this.rl.close();
          process.exit(0);
        }
      } else {
        await this.chat(trimmedInput);
      }

      this.rl.prompt();
    });

    this.rl.on('close', () => {
      console.log('\n👋 Goodbye!\n');
      process.exit(0);
    });
  }
}

// Start the CLI
const cli = new AgentCLI();
cli.start().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
