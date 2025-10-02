import { UniversalAIAgent, ConfigManager } from '../src/index.js';

async function basicExample() {
  try {
    // Check which providers are configured
    const envStatus = ConfigManager.validateEnvironment();
    console.log('Provider API Keys Status:', envStatus);

    // Create agent with OpenAI (make sure you have OPENAI_API_KEY in your .env)
    const config = ConfigManager.createAgentConfig(
      'openai',
      'gpt-4-turbo-preview',
      'You are a helpful AI assistant that provides concise and accurate responses.'
    );

    const agent = new UniversalAIAgent(config);

    // Simple chat
    console.log('\n=== Basic Chat ===');
    const response1 = await agent.chat('What is the capital of France?');
    console.log('Agent:', response1.content);
    console.log('Usage:', response1.usage);

    // Follow-up question
    const response2 = await agent.chat('What is its population?');
    console.log('Agent:', response2.content);

    // View conversation history
    console.log('\n=== Conversation History ===');
    const history = agent.getConversationHistory();
    history.forEach((msg, i) => {
      console.log(`${i + 1}. ${msg.role}: ${msg.content.substring(0, 100)}...`);
    });

  } catch (error) {
    console.error('Error:', error instanceof Error ? error.message : error);
  }
}

async function providerSwitchingExample() {
  try {
    console.log('\n=== Provider Switching Example ===');
    
    // Start with OpenAI
    const config = ConfigManager.createAgentConfig('openai', 'gpt-3.5-turbo');
    const agent = new UniversalAIAgent(config);

    const question = 'Explain quantum computing in one sentence.';
    
    // Get response from OpenAI
    console.log('\nOpenAI Response:');
    const openaiResponse = await agent.chat(question);
    console.log(openaiResponse.content);

    // Switch to Anthropic (if configured)
    const envStatus = ConfigManager.validateEnvironment();
    if (envStatus.anthropic) {
      await agent.switchProvider('anthropic', ConfigManager.getProviderConfig('anthropic'));
      await agent.switchModel('claude-3-5-sonnet-20241022');
      agent.clearConversationHistory(); // Start fresh conversation

      console.log('\nAnthropic Response:');
      const anthropicResponse = await agent.chat(question);
      console.log(anthropicResponse.content);
    }

    // Switch to Google (if configured)
    if (envStatus.google) {
      await agent.switchProvider('google', ConfigManager.getProviderConfig('google'));
      await agent.switchModel('gemini-2.0-flash');
      agent.clearConversationHistory();

      console.log('\nGoogle (Gemini) Response:');
      const googleResponse = await agent.chat(question);
      console.log(googleResponse.content);
    }

    // Switch to Grok (if configured)
    if (envStatus.grok) {
      await agent.switchProvider('grok', ConfigManager.getProviderConfig('grok'));
      await agent.switchModel('grok-beta');
      agent.clearConversationHistory();

      console.log('\nGrok Response:');
      const grokResponse = await agent.chat(question);
      console.log(grokResponse.content);
    }

  } catch (error) {
    console.error('Error:', error instanceof Error ? error.message : error);
  }
}

async function modelListingExample() {
  try {
    console.log('\n=== Available Models Example ===');
    
    const providers = UniversalAIAgent.getSupportedProviders();
    
    for (const provider of providers) {
      const envStatus = ConfigManager.validateEnvironment();
      if (!envStatus[provider]) {
        console.log(`${provider}: API key not configured`);
        continue;
      }

      try {
        const config = ConfigManager.createAgentConfig(
          provider as any,
          ConfigManager.getDefaultModels()[provider as keyof typeof ConfigManager.getDefaultModels]
        );
        const agent = new UniversalAIAgent(config);
        const models = await agent.listAvailableModels();
        console.log(`${provider}:`, models.slice(0, 5)); // Show first 5 models
      } catch (error) {
        console.log(`${provider}: Error listing models -`, error instanceof Error ? error.message : error);
      }
    }
  } catch (error) {
    console.error('Error:', error instanceof Error ? error.message : error);
  }
}

// Run examples
async function runExamples() {
  console.log('🤖 Universal AI Agent Examples\n');
  
  await basicExample();
  await providerSwitchingExample();
  await modelListingExample();
}

runExamples().catch(console.error);
