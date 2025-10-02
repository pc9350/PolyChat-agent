import { AIProvider, Message, ModelConfig, AgentResponse, ProviderConfig } from '../types/index.js';

export abstract class BaseProvider implements AIProvider {
  abstract name: AIProvider['name'];
  protected config: ProviderConfig;

  constructor(config: ProviderConfig) {
    this.config = config;
  }

  abstract generateResponse(
    messages: Message[], 
    config: ModelConfig
  ): Promise<AgentResponse>;

  async listModels(): Promise<string[]> {
    throw new Error(`listModels not implemented for ${this.name} provider`);
  }

  protected validateConfig(): void {
    if (!this.config.apiKey) {
      throw new Error(`API key is required for ${this.name} provider`);
    }
  }

  protected formatMessages(messages: Message[]): Message[] {
    return messages.filter(msg => msg.content.trim().length > 0);
  }
}
