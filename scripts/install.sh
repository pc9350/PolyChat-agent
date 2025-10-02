#!/bin/bash

echo "🚀 Installing Universal AI Agent dependencies..."

# Install dependencies
npm install

echo "✅ Dependencies installed!"

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp env.example .env
    echo "⚠️  Please edit .env file and add your API keys"
else
    echo "✅ .env file already exists"
fi

# Build the project
echo "🔨 Building TypeScript..."
npm run build

echo "✅ Build complete!"

# Check environment
echo "🔍 Checking environment configuration..."
node -e "
const { ConfigManager } = require('./dist/config.js');
const status = ConfigManager.validateEnvironment();
console.log('Provider API Keys Status:');
Object.entries(status).forEach(([provider, configured]) => {
  console.log(\`  \${provider}: \${configured ? '✅' : '❌'}\`);
});
if (Object.values(status).some(Boolean)) {
  console.log('\\n🎉 Ready to use! Run: npm run dev examples/basic-usage.ts');
} else {
  console.log('\\n⚠️  Please configure at least one API key in .env file');
}
"

echo "📚 Check README.md for usage examples!"
