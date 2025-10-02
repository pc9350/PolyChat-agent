import OpenAI from 'openai';
import { BaseProvider } from './base-provider.js';
import { Message, ModelConfig, AgentResponse, ProviderConfig } from '../types/index.js';

export class OpenAIProvider extends BaseProvider {
  name = 'openai' as const;
  private client: OpenAI;

  constructor(config: ProviderConfig) {
    super(config);
    this.validateConfig();
    
    this.client = new OpenAI({
      apiKey: config.apiKey,
      baseURL: config.baseUrl,
      organization: config.organization,
    });
  }

  async generateResponse(
    messages: Message[], 
    config: ModelConfig
  ): Promise<AgentResponse> {
    try {
      const formattedMessages = this.formatMessages(messages);
      
      const response = await this.client.chat.completions.create({
        model: config.model,
        messages: formattedMessages as OpenAI.Chat.Completions.ChatCompletionMessageParam[],
        max_completion_tokens: config.maxTokens,
        top_p: config.topP,
        frequency_penalty: config.frequencyPenalty,
        presence_penalty: config.presencePenalty,
        stop: config.stop,
      });

      const choice = response.choices[0];
      if (!choice?.message?.content) {
        throw new Error('No response content received from OpenAI');
      }

      return {
        content: choice.message.content,
        usage: response.usage ? {
          promptTokens: response.usage.prompt_tokens,
          completionTokens: response.usage.completion_tokens,
          totalTokens: response.usage.total_tokens,
        } : undefined,
        model: response.model,
        provider: this.name,
      };
    } catch (error) {
      throw new Error(`OpenAI API error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async listModels(): Promise<string[]> {
    try {
      const response = await this.client.models.list();
      return response.data
        .filter(model => model.id.includes('gpt'))
        .map(model => model.id)
        .sort();
    } catch (error) {
      throw new Error(`Failed to list OpenAI models: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}
