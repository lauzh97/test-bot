const fs = require('fs');
const path = require('path');

// Storage directory
const STORAGE_DIR = path.join(__dirname, '..', 'storage');
const MAX_MESSAGES_PER_USER = 50;

// Ensure storage directory exists
if (!fs.existsSync(STORAGE_DIR)) {
    fs.mkdirSync(STORAGE_DIR, { recursive: true });
}

// Get storage file path for a user-channel combination
function getStorageFilePath(userId, channelId) {
    const safeId = `${userId}-${channelId}`.replace(/[^a-zA-Z0-9-_]/g, '_');
    return path.join(STORAGE_DIR, `${safeId}.json`);
}

// Load conversation history from file
async function loadConversationHistory(userId, channelId) {
    try {
        const filePath = getStorageFilePath(userId, channelId);
        
        if (!fs.existsSync(filePath)) {
            console.log(`No saved history found for user ${userId} in channel ${channelId}`);
            return [];
        }
        
        const data = fs.readFileSync(filePath, 'utf-8');
        const history = JSON.parse(data);
        
        console.log(`Loaded ${history.length} messages from file for user ${userId}`);
        
        // Limit to MAX_MESSAGES_PER_USER
        return history.slice(-MAX_MESSAGES_PER_USER);
    } catch (error) {
        console.error('Error loading conversation history from file:', error.message);
        return [];
    }
}

// Save conversation history to file
async function saveConversationHistory(userId, channelId, history) {
    try {
        const filePath = getStorageFilePath(userId, channelId);
        
        // Limit to MAX_MESSAGES_PER_USER before saving
        const limitedHistory = history.slice(-MAX_MESSAGES_PER_USER);
        
        fs.writeFileSync(filePath, JSON.stringify(limitedHistory, null, 2), 'utf-8');
        console.log(`Saved ${limitedHistory.length} messages to file for user ${userId}`);
    } catch (error) {
        console.error('Error saving conversation history to file:', error.message);
    }
}

// Clear conversation history for a user
async function clearConversationHistory(userId, channelId) {
    try {
        const filePath = getStorageFilePath(userId, channelId);
        
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            console.log(`Cleared history for user ${userId} in channel ${channelId}`);
        }
    } catch (error) {
        console.error('Error clearing conversation history:', error.message);
    }
}

module.exports = {
    loadConversationHistory,
    saveConversationHistory,
    clearConversationHistory,
    STORAGE_DIR,
    MAX_MESSAGES_PER_USER
};
