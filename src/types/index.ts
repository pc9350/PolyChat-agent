export interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ModelConfig {
  model: string;
  temperature?: number;
  maxTokens?: number;
  topP?: number;
  frequencyPenalty?: number;
  presencePenalty?: number;
  stop?: string[];
}

export interface AgentResponse {
  content: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  model: string;
  provider: string;
}

export interface ProviderConfig {
  apiKey: string;
  baseUrl?: string;
  organization?: string;
}

export type Provider = 
  | 'openai' 
  | 'anthropic' 
  | 'google' 
  | 'grok';

export interface AIProvider {
  name: Provider;
  generateResponse(
    messages: Message[], 
    config: ModelConfig
  ): Promise<AgentResponse>;
  listModels?(): Promise<string[]>;
}

export interface AgentConfig {
  provider: Provider;
  model: string;
  systemPrompt?: string;
  temperature?: number;
  maxTokens?: number;
  providerConfig: ProviderConfig;
}
