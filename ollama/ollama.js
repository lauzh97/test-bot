const { spawn } = require('child_process');
const http = require('http');
require('dotenv').config();

// Ollama process management
let ollamaProcess = null;
const OLLAMA_HOST = process.env.OLLAMA_HOST || 'http://localhost:11434';

// Check if Ollama is already running
async function isOllamaRunning() {
    return new Promise((resolve) => {
        const url = new URL('/api/tags', OLLAMA_HOST);
        
        const req = http.get(url, (res) => {
            if (res.statusCode === 200) {
                resolve(true);
            } else {
                resolve(false);
            }
        });
        
        req.on('error', () => {
            resolve(false);
        });
        
        req.setTimeout(3000, () => {
            req.destroy();
            resolve(false);
        });
    });
}

// Start Ollama service
async function startOllama() {
    // Check if Ollama is already running
    const alreadyRunning = await isOllamaRunning();
    if (alreadyRunning) {
        console.log('Ollama service is already running. Using existing instance.');
        return;
    }
    
    return new Promise((resolve, reject) => {
        console.log('Starting Ollama service...');
        ollamaProcess = spawn('ollama', ['serve'], {
            stdio: ['ignore', 'pipe', 'pipe'],
            detached: false
        });
        
        ollamaProcess.stdout.on('data', (data) => {
            const output = data.toString();
            if (output.includes('Listening on')) {
                console.log('Ollama service started:', output.trim());
                resolve();
            }
        });
        
        ollamaProcess.stderr.on('data', (data) => {
            console.log('Ollama:', data.toString().trim());
        });
        
        ollamaProcess.on('error', (err) => {
            console.error('Failed to start Ollama:', err.message);
            reject(err);
        });
        
        ollamaProcess.on('close', (code) => {
            console.log(`Ollama process exited with code ${code}`);
            ollamaProcess = null;
        });
        
        // Timeout after 10 seconds
        setTimeout(() => {
            resolve(); // Assume it started even if we didn't see the message
        }, 10000);
    });
}

// Stop Ollama service
function stopOllama() {
    if (ollamaProcess) {
        console.log('Stopping Ollama service...');
        ollamaProcess.kill('SIGTERM');
        ollamaProcess = null;
    }
}

// Graceful shutdown handler
function gracefulShutdown(signal, client) {
    console.log(`\nReceived ${signal}. Shutting down gracefully...`);
    
    // Stop Ollama first
    stopOllama();
    
    // Then disconnect Discord
    if (client) {
        client.destroy();
    }
    
    process.exit(0);
}

// Register shutdown handlers
function registerShutdownHandlers(client) {
    process.on('SIGINT', () => gracefulShutdown('SIGINT', client));
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM', client));
}

module.exports = {
    startOllama,
    stopOllama,
    registerShutdownHandlers,
    isOllamaRunning
};
