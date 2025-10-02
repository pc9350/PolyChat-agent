import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';
import { BaseProvider } from './base-provider.js';
import { Message, ModelConfig, AgentResponse, ProviderConfig } from '../types/index.js';

export class GoogleProvider extends BaseProvider {
  name = 'google' as const;
  private client: GoogleGenerativeAI;

  constructor(config: ProviderConfig) {
    super(config);
    this.validateConfig();
    
    this.client = new GoogleGenerativeAI(config.apiKey);
  }

  async generateResponse(
    messages: Message[], 
    config: ModelConfig
  ): Promise<AgentResponse> {
    try {
      const formattedMessages = this.formatMessages(messages);
      const model: GenerativeModel = this.client.getGenerativeModel({ 
        model: config.model,
        generationConfig: {
          temperature: config.temperature,
          maxOutputTokens: config.maxTokens,
          topP: config.topP,
          stopSequences: config.stop,
        },
      });

      // Convert messages to Google's format
      const systemMessage = formattedMessages.find(msg => msg.role === 'system');
      const conversationMessages = formattedMessages.filter(msg => msg.role !== 'system');

      let prompt = '';
      if (systemMessage) {
        prompt += `System: ${systemMessage.content}\n\n`;
      }

      // Convert conversation to a single prompt for Google's format
      conversationMessages.forEach(msg => {
        const roleLabel = msg.role === 'user' ? 'Human' : 'Assistant';
        prompt += `${roleLabel}: ${msg.content}\n\n`;
      });

      prompt += 'Assistant:';

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      if (!text) {
        throw new Error('No response content received from Google');
      }

      return {
        content: text,
        usage: response.usageMetadata ? {
          promptTokens: response.usageMetadata.promptTokenCount || 0,
          completionTokens: response.usageMetadata.candidatesTokenCount || 0,
          totalTokens: response.usageMetadata.totalTokenCount || 0,
        } : undefined,
        model: config.model,
        provider: this.name,
      };
    } catch (error) {
      throw new Error(`Google API error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async listModels(): Promise<string[]> {
    return [
      'gemini-1.5-pro',
      'gemini-1.5-flash',
      'gemini-1.0-pro',
      'gemini-pro-vision',
    ];
  }
}
