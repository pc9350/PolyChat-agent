import { UniversalAIAgent, ConfigManager, Message } from '../src/index.js';

async function compareProvidersExample() {
  console.log('\n=== Provider Comparison Example ===');
  
  const question = 'Write a haiku about artificial intelligence.';
  const providers = ['openai', 'anthropic', 'google', 'grok'] as const;
  const results: { provider: string; response: string; model: string }[] = [];

  for (const provider of providers) {
    const envStatus = ConfigManager.validateEnvironment();
    if (!envStatus[provider]) {
      console.log(`Skipping ${provider}: API key not configured`);
      continue;
    }

    try {
      const defaultModels = ConfigManager.getDefaultModels();
      const config = ConfigManager.createAgentConfig(
        provider,
        defaultModels[provider],
        'You are a creative AI assistant.'
      );

      const agent = new UniversalAIAgent(config);
      const response = await agent.chat(question);
      
      results.push({
        provider,
        response: response.content,
        model: response.model,
      });

      console.log(`\n${provider.toUpperCase()} (${response.model}):`);
      console.log(response.content);
      console.log(`Usage: ${response.usage?.totalTokens || 'N/A'} tokens`);

    } catch (error) {
      console.error(`Error with ${provider}:`, error instanceof Error ? error.message : error);
    }
  }

  return results;
}

async function customMessagesExample() {
  console.log('\n=== Custom Messages Example ===');

  const config = ConfigManager.createAgentConfig(
    'openai',
    'gpt-3.5-turbo',
    undefined,
    { temperature: 0.9, maxTokens: 150 }
  );

  const agent = new UniversalAIAgent(config);

  // Create custom message sequence
  const messages: Message[] = [
    {
      role: 'system',
      content: 'You are a pirate captain giving orders to your crew.',
    },
    {
      role: 'user',
      content: 'We need to find treasure on this island.',
    },
    {
      role: 'assistant',
      content: 'Aye, matey! We\'ll search every cave and cove until we find that buried gold!',
    },
    {
      role: 'user',
      content: 'What should we do if we encounter other pirates?',
    },
  ];

  try {
    const response = await agent.generateResponse(messages, {
      temperature: 1.0,
      maxTokens: 200,
    });

    console.log('Pirate Captain:', response.content);
  } catch (error) {
    console.error('Error:', error instanceof Error ? error.message : error);
  }
}

async function dynamicModelSwitchingExample() {
  console.log('\n=== Dynamic Model Switching Example ===');

  const config = ConfigManager.createAgentConfig(
    'openai',
    'gpt-3.5-turbo',
    'You are a helpful assistant that can switch between different reasoning modes.'
  );

  const agent = new UniversalAIAgent(config);

  // Start with a simple question on a fast model
  console.log('\nUsing GPT-3.5-turbo for quick response:');
  const quickResponse = await agent.chat('What is 2+2?');
  console.log('Quick answer:', quickResponse.content);

  // Switch to a more powerful model for complex reasoning
  await agent.switchModel('gpt-4-turbo-preview');
  console.log('\nSwitching to GPT-4-turbo for complex reasoning:');
  
  const complexResponse = await agent.chat(
    'Now explain the mathematical concept behind addition and how it relates to number theory.'
  );
  console.log('Complex answer:', complexResponse.content.substring(0, 200) + '...');
  
  // Show current configuration
  const currentConfig = agent.getCurrentConfig();
  console.log('\nCurrent configuration:', {
    provider: currentConfig.provider,
    model: currentConfig.model,
    temperature: currentConfig.temperature,
  });
}

async function errorHandlingExample() {
  console.log('\n=== Error Handling Example ===');

  try {
    // Try to create agent with invalid configuration
    const badConfig = ConfigManager.createAgentConfig(
      'openai',
      'invalid-model',
      'Test prompt'
    );
    
    // Override with bad API key
    badConfig.providerConfig.apiKey = 'invalid-key';
    
    const agent = new UniversalAIAgent(badConfig);
    await agent.chat('This should fail');
    
  } catch (error) {
    console.log('Caught expected error:', error instanceof Error ? error.message : error);
  }

  try {
    // Try with missing API key
    const config = ConfigManager.createAgentConfig('openai', 'gpt-3.5-turbo');
    config.providerConfig.apiKey = '';
    
    const agent = new UniversalAIAgent(config);
    await agent.chat('This should also fail');
    
  } catch (error) {
    console.log('Caught validation error:', error instanceof Error ? error.message : error);
  }
}

async function batchProcessingExample() {
  console.log('\n=== Batch Processing Example ===');

  const config = ConfigManager.createAgentConfig(
    'openai',
    'gpt-3.5-turbo',
    'You are a helpful assistant that provides brief, accurate answers.'
  );

  const agent = new UniversalAIAgent(config);

  const questions = [
    'What is the largest planet in our solar system?',
    'Who wrote Romeo and Juliet?',
    'What is the chemical symbol for gold?',
    'In what year did World War II end?',
  ];

  console.log('Processing questions in batch...');
  
  const startTime = Date.now();
  const promises = questions.map(async (question, index) => {
    try {
      // Create separate agents for parallel processing
      const batchAgent = new UniversalAIAgent(config);
      const response = await batchAgent.chat(question);
      return {
        question,
        answer: response.content,
        index,
        tokens: response.usage?.totalTokens,
      };
    } catch (error) {
      return {
        question,
        answer: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        index,
        tokens: 0,
      };
    }
  });

  const results = await Promise.all(promises);
  const endTime = Date.now();

  console.log(`\nProcessed ${questions.length} questions in ${endTime - startTime}ms:`);
  results
    .sort((a, b) => a.index - b.index)
    .forEach(result => {
      console.log(`\nQ: ${result.question}`);
      console.log(`A: ${result.answer}`);
      console.log(`Tokens: ${result.tokens || 'N/A'}`);
    });

  const totalTokens = results.reduce((sum, result) => sum + (result.tokens || 0), 0);
  console.log(`\nTotal tokens used: ${totalTokens}`);
}

// Run advanced examples
async function runAdvancedExamples() {
  console.log('🚀 Advanced Universal AI Agent Examples\n');
  
  await compareProvidersExample();
  await customMessagesExample();
  await dynamicModelSwitchingExample();
  await errorHandlingExample();
  await batchProcessingExample();
}

runAdvancedExamples().catch(console.error);
