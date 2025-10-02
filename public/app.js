// State management
let sessionId = null;
let currentProvider = null;
let currentModel = null;
let isLoading = false;

// DOM elements
const chatContainer = document.getElementById('chatContainer');
const welcomeScreen = document.getElementById('welcomeScreen');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');
const clearBtn = document.getElementById('clearBtn');
const providerSelect = document.getElementById('providerSelect');
const statusText = document.getElementById('statusText');
const modelInfo = document.getElementById('modelInfo');
const providerCards = document.getElementById('providerCards');

// Provider icons
const providerIcons = {
    openai: '🟢',
    anthropic: '🔵',
    google: '🔴',
    grok: '⚫'
};

// Initialize
async function init() {
    try {
        const response = await fetch('/api/status');
        const data = await response.json();
        
        if (data.success) {
            populateProviders(data.providers);
        } else {
            showError('Failed to load providers');
        }
    } catch (error) {
        showError('Failed to connect to server');
    }
}

// Populate provider dropdown and cards
function populateProviders(providers) {
    // Populate select dropdown
    providerSelect.innerHTML = '<option value="">Select Provider...</option>';
    
    providers.forEach(provider => {
        if (provider.configured) {
            const option = document.createElement('option');
            option.value = provider.name;
            option.textContent = `${provider.name.charAt(0).toUpperCase() + provider.name.slice(1)} (${provider.defaultModel})`;
            providerSelect.appendChild(option);
        }
    });

    // Populate provider cards
    providerCards.innerHTML = '';
    providers.forEach(provider => {
        const card = document.createElement('div');
        card.className = `provider-card ${!provider.configured ? 'disabled' : ''}`;
        card.innerHTML = `
            <div class="provider-icon">${providerIcons[provider.name] || '🤖'}</div>
            <div class="provider-name">${provider.name}</div>
            ${!provider.configured ? '<div style="font-size: 12px; color: #999;">Not configured</div>' : ''}
        `;
        
        if (provider.configured) {
            card.addEventListener('click', () => {
                providerSelect.value = provider.name;
                initializeAgent(provider.name, provider.defaultModel);
            });
        }
        
        providerCards.appendChild(card);
    });
}

// Initialize agent session
async function initializeAgent(provider, model) {
    try {
        statusText.textContent = 'Initializing...';
        
        const response = await fetch('/api/init', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ provider, model })
        });
        
        const data = await response.json();
        
        if (data.success) {
            sessionId = data.sessionId;
            currentProvider = data.provider;
            currentModel = data.model;
            
            welcomeScreen.classList.add('hidden');
            messageInput.disabled = false;
            sendBtn.disabled = false;
            
            statusText.textContent = `Connected to ${currentProvider}`;
            modelInfo.textContent = `Model: ${currentModel}`;
            
            addSystemMessage(`Connected to ${currentProvider} using ${currentModel}. Start chatting!`);
        } else {
            showError(data.error || 'Failed to initialize agent');
        }
    } catch (error) {
        showError('Failed to initialize agent');
    }
}

// Send message
async function sendMessage() {
    const message = messageInput.value.trim();
    
    if (!message || isLoading || !sessionId) return;
    
    // Add user message to chat
    addMessage('user', message);
    messageInput.value = '';
    messageInput.style.height = 'auto';
    
    // Show loading
    isLoading = true;
    sendBtn.disabled = true;
    const loadingEl = showLoading();
    
    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sessionId, message })
        });
        
        const data = await response.json();
        
        if (data.success) {
            removeLoading(loadingEl);
            addMessage('assistant', data.response, data.usage);
        } else {
            removeLoading(loadingEl);
            showError(data.error || 'Failed to get response');
        }
    } catch (error) {
        removeLoading(loadingEl);
        showError('Failed to send message');
    } finally {
        isLoading = false;
        sendBtn.disabled = false;
        messageInput.focus();
    }
}

// Add message to chat
function addMessage(role, content, usage) {
    const messageEl = document.createElement('div');
    messageEl.className = `message ${role}`;
    
    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = role === 'user' ? '👤' : '🤖';
    
    const contentEl = document.createElement('div');
    contentEl.className = 'message-content';
    contentEl.textContent = content;
    
    if (usage) {
        const meta = document.createElement('div');
        meta.className = 'message-meta';
        meta.textContent = `Tokens: ${usage.totalTokens}`;
        contentEl.appendChild(meta);
    }
    
    messageEl.appendChild(avatar);
    messageEl.appendChild(contentEl);
    chatContainer.appendChild(messageEl);
    
    scrollToBottom();
}

// Add system message
function addSystemMessage(content) {
    const messageEl = document.createElement('div');
    messageEl.style.cssText = 'text-align: center; color: #6c757d; font-size: 14px; margin: 20px 0;';
    messageEl.textContent = content;
    chatContainer.appendChild(messageEl);
}

// Show loading indicator
function showLoading() {
    const loadingEl = document.createElement('div');
    loadingEl.className = 'loading active';
    loadingEl.innerHTML = `
        <div class="loading-dots">
            <span></span>
            <span></span>
            <span></span>
        </div>
    `;
    chatContainer.appendChild(loadingEl);
    scrollToBottom();
    return loadingEl;
}

// Remove loading indicator
function removeLoading(loadingEl) {
    if (loadingEl && loadingEl.parentNode) {
        loadingEl.parentNode.removeChild(loadingEl);
    }
}

// Show error message
function showError(message) {
    const errorEl = document.createElement('div');
    errorEl.className = 'error-message';
    errorEl.textContent = `❌ ${message}`;
    chatContainer.appendChild(errorEl);
    scrollToBottom();
    
    setTimeout(() => {
        if (errorEl.parentNode) {
            errorEl.parentNode.removeChild(errorEl);
        }
    }, 5000);
}

// Clear conversation
async function clearConversation() {
    if (!sessionId) return;
    
    try {
        const response = await fetch(`/api/clear/${sessionId}`, {
            method: 'POST'
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Remove all messages except welcome screen
            const messages = chatContainer.querySelectorAll('.message, .error-message, div[style*="text-align: center"]');
            messages.forEach(msg => msg.remove());
            
            addSystemMessage('Conversation cleared. Start a new chat!');
        }
    } catch (error) {
        showError('Failed to clear conversation');
    }
}

// Switch provider
async function switchProvider() {
    const provider = providerSelect.value;
    
    if (!provider || !sessionId) {
        if (provider && !sessionId) {
            // Initialize new agent
            const option = providerSelect.options[providerSelect.selectedIndex];
            const model = option.textContent.match(/\((.+)\)/)[1];
            initializeAgent(provider, model);
        }
        return;
    }
    
    try {
        statusText.textContent = 'Switching provider...';
        
        const response = await fetch('/api/switch', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sessionId, provider })
        });
        
        const data = await response.json();
        
        if (data.success) {
            currentProvider = data.provider;
            currentModel = data.model;
            
            statusText.textContent = `Connected to ${currentProvider}`;
            modelInfo.textContent = `Model: ${currentModel}`;
            
            addSystemMessage(`Switched to ${currentProvider} using ${currentModel}`);
        } else {
            showError(data.error || 'Failed to switch provider');
        }
    } catch (error) {
        showError('Failed to switch provider');
    }
}

// Scroll to bottom of chat
function scrollToBottom() {
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

// Auto-resize textarea
messageInput.addEventListener('input', function() {
    this.style.height = 'auto';
    this.style.height = Math.min(this.scrollHeight, 150) + 'px';
});

// Event listeners
sendBtn.addEventListener('click', sendMessage);
clearBtn.addEventListener('click', clearConversation);
providerSelect.addEventListener('change', switchProvider);

messageInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

// Initialize app
init();
