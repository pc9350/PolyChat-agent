import { z } from 'zod';
import { ProviderFactory } from './providers/index.js';
import { 
  AIProvider, 
  AgentConfig, 
  Message, 
  ModelConfig, 
  AgentResponse,
  Provider 
} from './types/index.js';

const AgentConfigSchema = z.object({
  provider: z.enum(['openai', 'anthropic', 'google', 'grok']),
  model: z.string(),
  systemPrompt: z.string().optional(),
  temperature: z.number().min(0).max(2).optional(),
  maxTokens: z.number().positive().optional(),
  providerConfig: z.object({
    apiKey: z.string(),
    baseUrl: z.string().optional(),
    organization: z.string().optional(),
  }),
});

export class UniversalAIAgent {
  private provider: AIProvider;
  private config: AgentConfig;
  private conversationHistory: Message[] = [];

  constructor(config: AgentConfig) {
    // Validate configuration
    const validatedConfig = AgentConfigSchema.parse(config);
    this.config = validatedConfig;
    
    // Initialize provider
    this.provider = ProviderFactory.createProvider(
      this.config.provider, 
      this.config.providerConfig
    );

    // Add system prompt to conversation history if provided
    if (this.config.systemPrompt) {
      this.conversationHistory.push({
        role: 'system',
        content: this.config.systemPrompt,
      });
    }
  }

  async chat(message: string): Promise<AgentResponse> {
    // Add user message to history
    this.conversationHistory.push({
      role: 'user',
      content: message,
    });

    const modelConfig: ModelConfig = {
      model: this.config.model,
      temperature: this.config.temperature,
      maxTokens: this.config.maxTokens,
    };

    try {
      const response = await this.provider.generateResponse(
        this.conversationHistory,
        modelConfig
      );

      // Add assistant response to history
      this.conversationHistory.push({
        role: 'assistant',
        content: response.content,
      });

      return response;
    } catch (error) {
      throw new Error(`Agent chat error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async generateResponse(
    messages: Message[], 
    modelConfig?: Partial<ModelConfig>
  ): Promise<AgentResponse> {
    const config: ModelConfig = {
      model: this.config.model,
      temperature: this.config.temperature,
      maxTokens: this.config.maxTokens,
      ...modelConfig,
    };

    return this.provider.generateResponse(messages, config);
  }

  async switchProvider(provider: Provider, providerConfig: AgentConfig['providerConfig']): Promise<void> {
    this.config.provider = provider;
    this.config.providerConfig = providerConfig;
    this.provider = ProviderFactory.createProvider(provider, providerConfig);
  }

  async switchModel(model: string): Promise<void> {
    this.config.model = model;
  }

  async listAvailableModels(): Promise<string[]> {
    return this.provider.listModels?.() || [];
  }

  getConversationHistory(): Message[] {
    return [...this.conversationHistory];
  }

  clearConversationHistory(): void {
    this.conversationHistory = [];
    if (this.config.systemPrompt) {
      this.conversationHistory.push({
        role: 'system',
        content: this.config.systemPrompt,
      });
    }
  }

  getCurrentConfig(): AgentConfig {
    return { ...this.config };
  }

  updateSystemPrompt(systemPrompt: string): void {
    this.config.systemPrompt = systemPrompt;
    
    // Update conversation history
    const systemMessageIndex = this.conversationHistory.findIndex(msg => msg.role === 'system');
    if (systemMessageIndex >= 0) {
      this.conversationHistory[systemMessageIndex].content = systemPrompt;
    } else {
      this.conversationHistory.unshift({
        role: 'system',
        content: systemPrompt,
      });
    }
  }

  static getSupportedProviders(): Provider[] {
    return ProviderFactory.getSupportedProviders();
  }
}
