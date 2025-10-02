import { OpenAIProvider } from './openai-provider.js';
import { AnthropicProvider } from './anthropic-provider.js';
import { GoogleProvider } from './google-provider.js';
import { GrokProvider } from './grok-provider.js';
import { AIProvider, Provider, ProviderConfig } from '../types/index.js';

export class ProviderFactory {
  static createProvider(provider: Provider, config: ProviderConfig): AIProvider {
    switch (provider) {
      case 'openai':
        return new OpenAIProvider(config);
      case 'anthropic':
        return new AnthropicProvider(config);
      case 'google':
        return new GoogleProvider(config);
      case 'grok':
        return new GrokProvider(config);
      default:
        throw new Error(`Unsupported provider: ${provider}`);
    }
  }

  static getSupportedProviders(): Provider[] {
    return ['openai', 'anthropic', 'google', 'grok'];
  }
}

export {
  OpenAIProvider,
  AnthropicProvider,
  GoogleProvider,
  GrokProvider,
};
