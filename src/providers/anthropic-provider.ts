import Anthropic from '@anthropic-ai/sdk';
import { BaseProvider } from './base-provider.js';
import { Message, ModelConfig, AgentResponse, ProviderConfig } from '../types/index.js';

export class AnthropicProvider extends BaseProvider {
  name = 'anthropic' as const;
  private client: Anthropic;

  constructor(config: ProviderConfig) {
    super(config);
    this.validateConfig();
    
    this.client = new Anthropic({
      apiKey: config.apiKey,
      baseURL: config.baseUrl,
    });
  }

  async generateResponse(
    messages: Message[], 
    config: ModelConfig
  ): Promise<AgentResponse> {
    try {
      const formattedMessages = this.formatMessages(messages);
      
      // Separate system message from other messages
      const systemMessage = formattedMessages.find(msg => msg.role === 'system');
      const conversationMessages = formattedMessages.filter(msg => msg.role !== 'system');

      const response = await this.client.messages.create({
        model: config.model,
        max_tokens: config.maxTokens || 4096,
        temperature: config.temperature,
        top_p: config.topP,
        system: systemMessage?.content,
        messages: conversationMessages.map(msg => ({
          role: msg.role as 'user' | 'assistant',
          content: msg.content,
        })),
        stop_sequences: config.stop,
      });

      if (!response.content[0] || response.content[0].type !== 'text') {
        throw new Error('No text response received from Anthropic');
      }

      return {
        content: response.content[0].text,
        usage: response.usage ? {
          promptTokens: response.usage.input_tokens,
          completionTokens: response.usage.output_tokens,
          totalTokens: response.usage.input_tokens + response.usage.output_tokens,
        } : undefined,
        model: response.model,
        provider: this.name,
      };
    } catch (error) {
      throw new Error(`Anthropic API error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async listModels(): Promise<string[]> {
    // Anthropic doesn't have a public models endpoint, so we return known models
    return [
      'claude-3-5-sonnet-20241022',
      'claude-3-5-haiku-20241022',
      'claude-3-opus-20240229',
      'claude-3-sonnet-20240229',
      'claude-3-haiku-20240307',
    ];
  }
}
