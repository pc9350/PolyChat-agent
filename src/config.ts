import { config } from 'dotenv';
import { AgentConfig } from './types/index.js';

// Load environment variables
config();

export class ConfigManager {
  static getProviderConfig(provider: string) {
    const configs = {
      openai: {
        apiKey: process.env.OPENAI_API_KEY || '',
        baseUrl: process.env.OPENAI_BASE_URL,
        organization: process.env.OPENAI_ORGANIZATION,
      },
      anthropic: {
        apiKey: process.env.ANTHROPIC_API_KEY || '',
        baseUrl: process.env.ANTHROPIC_BASE_URL,
      },
      google: {
        apiKey: process.env.GOOGLE_API_KEY || '',
      },
      grok: {
        apiKey: process.env.GROK_API_KEY || '',
        baseUrl: process.env.GROK_BASE_URL || 'https://api.x.ai/v1',
      },
    };

    return configs[provider as keyof typeof configs] || { apiKey: '' };
  }

  static createAgentConfig(
    provider: AgentConfig['provider'],
    model: string,
    systemPrompt?: string,
    options?: {
      temperature?: number;
      maxTokens?: number;
    }
  ): AgentConfig {
    return {
      provider,
      model,
      systemPrompt,
      temperature: options?.temperature || 0.7,
      maxTokens: options?.maxTokens || 2048,
      providerConfig: this.getProviderConfig(provider),
    };
  }

  static getDefaultModels() {
    return {
      openai: 'gpt-5-nano-2025-08-07',
      anthropic: 'claude-3-5-sonnet-20241022',
      google: 'gemini-2.0-flash',
      grok: 'grok-beta',
    };
  }

  static validateEnvironment(): { [key: string]: boolean } {
    const providers = ['openai', 'anthropic', 'google', 'grok'];
    const status: { [key: string]: boolean } = {};

    providers.forEach(provider => {
      const config = this.getProviderConfig(provider);
      status[provider] = Boolean(config.apiKey);
    });

    return status;
  }
}
