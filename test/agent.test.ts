import { UniversalAIAgent, ConfigManager } from '../src/index.js';

describe('UniversalAIAgent', () => {
  const mockConfig = {
    provider: 'openai' as const,
    model: 'gpt-3.5-turbo',
    systemPrompt: 'You are a test assistant.',
    temperature: 0.7,
    maxTokens: 100,
    providerConfig: {
      apiKey: 'test-key',
    },
  };

  test('should create agent with valid config', () => {
    expect(() => new UniversalAIAgent(mockConfig)).not.toThrow();
  });

  test('should throw error with invalid config', () => {
    const invalidConfig = { ...mockConfig, provider: 'invalid' as any };
    expect(() => new UniversalAIAgent(invalidConfig)).toThrow();
  });

  test('should get supported providers', () => {
    const providers = UniversalAIAgent.getSupportedProviders();
    expect(providers).toContain('openai');
    expect(providers).toContain('anthropic');
    expect(providers).toContain('google');
    expect(providers).toContain('grok');
    expect(providers).toHaveLength(4);
  });

  test('should manage conversation history', () => {
    const agent = new UniversalAIAgent(mockConfig);
    
    // Should start with system message
    let history = agent.getConversationHistory();
    expect(history).toHaveLength(1);
    expect(history[0].role).toBe('system');

    // Clear history
    agent.clearConversationHistory();
    history = agent.getConversationHistory();
    expect(history).toHaveLength(1); // System message should remain
  });

  test('should update system prompt', () => {
    const agent = new UniversalAIAgent(mockConfig);
    const newPrompt = 'Updated system prompt';
    
    agent.updateSystemPrompt(newPrompt);
    const history = agent.getConversationHistory();
    
    expect(history[0].content).toBe(newPrompt);
  });

  test('should get current config', () => {
    const agent = new UniversalAIAgent(mockConfig);
    const currentConfig = agent.getCurrentConfig();
    
    expect(currentConfig.provider).toBe('openai');
    expect(currentConfig.model).toBe('gpt-3.5-turbo');
  });
});

describe('ConfigManager', () => {
  test('should create agent config', () => {
    const config = ConfigManager.createAgentConfig(
      'openai',
      'gpt-4',
      'Test prompt',
      { temperature: 0.5, maxTokens: 200 }
    );

    expect(config.provider).toBe('openai');
    expect(config.model).toBe('gpt-4');
    expect(config.systemPrompt).toBe('Test prompt');
    expect(config.temperature).toBe(0.5);
    expect(config.maxTokens).toBe(200);
  });

  test('should get default models', () => {
    const defaultModels = ConfigManager.getDefaultModels();
    
    expect(defaultModels.openai).toBeDefined();
    expect(defaultModels.anthropic).toBeDefined();
    expect(defaultModels.google).toBeDefined();
    expect(defaultModels.grok).toBeDefined();
  });

  test('should validate environment', () => {
    const status = ConfigManager.validateEnvironment();
    
    expect(typeof status.openai).toBe('boolean');
    expect(typeof status.anthropic).toBe('boolean');
    expect(typeof status.google).toBe('boolean');
    expect(typeof status.grok).toBe('boolean');
  });
});
