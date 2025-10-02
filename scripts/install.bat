@echo off
echo 🚀 Installing Universal AI Agent dependencies...

REM Install dependencies
call npm install

echo ✅ Dependencies installed!

REM Create .env file if it doesn't exist
if not exist .env (
    echo 📝 Creating .env file from template...
    copy env.example .env
    echo ⚠️  Please edit .env file and add your API keys
) else (
    echo ✅ .env file already exists
)

REM Build the project
echo 🔨 Building TypeScript...
call npm run build

echo ✅ Build complete!

REM Check environment
echo 🔍 Checking environment configuration...
node -e "const { ConfigManager } = require('./dist/config.js'); const status = ConfigManager.validateEnvironment(); console.log('Provider API Keys Status:'); Object.entries(status).forEach(([provider, configured]) => { console.log(`  ${provider}: ${configured ? '✅' : '❌'}`); }); if (Object.values(status).some(Boolean)) { console.log('\n🎉 Ready to use! Run: npm run example:basic'); } else { console.log('\n⚠️  Please configure at least one API key in .env file'); }"

echo 📚 Check README.md for usage examples!
pause
