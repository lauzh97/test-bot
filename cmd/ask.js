const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const Ollama = require('ollama').Ollama;
const storage = require('../ollama/storage');
require('dotenv').config();

// Ollama client setup
const ollama = new Ollama({
    host: process.env.OLLAMA_HOST
});

const agentModel = process.env.OLLAMA_MODEL; // Specify the model you want to use (e.g., qwen3.5:4b, qwen2:7b, etc.)

// Conversation history storage (per user per channel)
const conversations = new Map();

module.exports = {
    // Command data for registration
    data: new SlashCommandBuilder()
        .setName('ask')
        .setDescription('Ask the AI a question')
        .addStringOption(option =>
            option.setName('question')
                .setDescription('Your question for the AI')
                .setRequired(true)
        ),
    
    // Command execution handler
    async execute(interaction) {
        await interaction.deferReply();
        
        const question = interaction.options.getString('question');
        const userId = interaction.user.id;
        const channelId = interaction.channel.id;
        const conversationKey = `${userId}-${channelId}`;
        
        // Get or create conversation history for this user
        if (!conversations.has(conversationKey)) {
            // Load history from file on first use
            console.log(`Loading conversation history for user ${userId} in channel ${channelId}...`);
            const loadedHistory = await storage.loadConversationHistory(userId, channelId);
            conversations.set(conversationKey, loadedHistory);
            console.log(`Loaded ${loadedHistory.length} messages from file.`);
            if (loadedHistory.length > 0) {
                console.log('History preview:', JSON.stringify(loadedHistory.slice(-2), null, 2));
            }
        }
        
        const history = conversations.get(conversationKey);
        
        // Add user's question to history
        history.push({ role: 'user', content: question });
        
        // Debug: log the full history being sent to Ollama
        console.log(`Total conversation history length: ${history.length}`);
        
        // Add user's question to history (avoid duplicates)
        const lastMessage = history[history.length - 1];
        if (!lastMessage || lastMessage.content !== question || lastMessage.role !== 'user') {
            history.push({ role: 'user', content: question });
            console.log(`Added new message to history. Total: ${history.length}`);
        } else {
            console.log('Message already in history, skipping duplicate.');
        }
        
        // Limit history to prevent memory overflow (use storage limit)
        if (history.length > storage.MAX_MESSAGES_PER_USER) {
            history.shift(); // Remove oldest message
        }
        
        try {
            // Prepare the full conversation with system context
            const messages = [
                {
                    role: 'system',
                    content: `You are a helpful AI assistant in a Discord bot. 
                    You have access to the conversation history in this channel. 
                    Refer to previous messages when relevant. 
                    Keep responses concise and friendly. 
                    You are using the ${agentModel} model. 
                    Users in this discord server usually plays honkai star rail, zenless zone zero, and genshin impact. 
                    They often ask about game tips, character builds, and lore. 
                    Use this context to provide better answers.`
                },
                ...history
            ];
            
            // Debug: show what we're sending to Ollama
            console.log('Sending to Ollama - messages count:', messages.length);
            if (messages.length > 1) {
                console.log('Last 2 messages in history:', JSON.stringify(messages.slice(-2), null, 2));
            }
            
            // Call Ollama API
            const response = await ollama.chat({
                model: agentModel,
                messages: messages,
                stream: false
            });
            
            const aiResponse = response.message.content;
            
            // Save updated history to file
            await storage.saveConversationHistory(userId, channelId, history);
            
            // Add AI response to history
            history.push({ role: 'assistant', content: aiResponse });
            
            // Create embed for the response
            const embed = new EmbedBuilder()
                .setColor(0x00AE86) // Discord blurple
                .setTitle('🤖 AI Response')
                .setDescription(aiResponse)
                .setFooter({ text: `Model: ${agentModel} | User: ${interaction.user.tag}` })
                .setTimestamp();
            
            // Check if response is too long for embed
            if (aiResponse.length > 4096) {
                // Split into multiple messages
                const chunks = splitMessage(aiResponse, 4096);
                embed.setDescription(chunks[0]);
                await interaction.editReply({ embeds: [embed] });
                
                for (let i = 1; i < chunks.length; i++) {
                    const continuationEmbed = new EmbedBuilder()
                        .setColor(0x00AE86)
                        .setDescription(chunks[i])
                        .setFooter({ text: `Continuation... | ${interaction.user.tag}` });
                    await interaction.followUp({ embeds: [continuationEmbed] });
                }
            } else {
                await interaction.editReply({ embeds: [embed] });
            }
            
        } catch (error) {
            console.error('Error calling Ollama:', error);
            
            const errorEmbed = new EmbedBuilder()
                .setColor(0xFF0000)
                .setTitle('❌ Error')
                .setDescription('Failed to get a response from the AI. Make sure Ollama is running and the model is available.')
                .addFields({ name: 'Details', value: error.message })
                .setTimestamp();
            
            await interaction.editReply({ embeds: [errorEmbed] });
        }
    }
};

// Helper function to split long messages
function splitMessage(text, maxLength = 2000) {
    const chunks = [];
    let currentChunk = '';
    
    const lines = text.split('\n');
    for (const line of lines) {
        if (currentChunk.length + line.length + 1 > maxLength) {
            chunks.push(currentChunk);
            currentChunk = line;
        } else {
            currentChunk += (currentChunk ? '\n' : '') + line;
        }
    }
    
    if (currentChunk) {
        chunks.push(currentChunk);
    }
    
    return chunks;
}
