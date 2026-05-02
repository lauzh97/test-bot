const { Client, GatewayIntentBits, Events, Collection } = require('discord.js');
const { REST, Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Import Ollama manager
const ollamaManager = require('./ollama/ollama');

// Get credentials from environment
const DISCORD_TOKEN = process.env.DISCORD_BOT_TOKEN;
const DISCORD_APP_ID = process.env.DISCORD_APP_ID;

// Create client instance
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

// Register shutdown handlers
ollamaManager.registerShutdownHandlers(client);

// Load commands
client.commands = new Collection();
const commands = [];

const cmdFolder = path.join(__dirname, 'cmd');
const commandFiles = fs.readdirSync(cmdFolder).filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
    const command = require(`./cmd/${file}`);
    if ('data' in command && 'execute' in command) {
        client.commands.set(command.data.name, command);
        commands.push(command.data.toJSON());
        console.log(`Loaded command: ${command.data.name}`);
    } else {
        console.warn(`Command ${file} is missing "data" or "execute" property.`);
    }
}

// Handle ready event
client.once(Events.ClientReady, async (readyClient) => {
    console.log(`${readyClient.user.tag} has connected to Discord!`);
    console.log(`Bot ID: ${readyClient.user.id}`);
    
    // Register slash commands
    const rest = new REST({ version: '10' }).setToken(DISCORD_TOKEN);
    
    try {
        console.log('Started refreshing application (/) commands.');
        
        // Register commands globally
        const data = await rest.put(
            Routes.applicationCommands(DISCORD_APP_ID),
            { body: commands }
        );
        
        console.log(`Successfully reloaded ${data.length} application (/) commands.`);
    } catch (error) {
        console.error('Error registering commands:', error);
    }
});

// Handle interactions
client.on(Events.InteractionCreate, async (interaction) => {
    if (!interaction.isChatInputCommand()) return;
    
    const command = client.commands.get(interaction.commandName);
    
    if (!command) {
        console.error(`No command matching ${interaction.commandName} was found.`);
        return;
    }
    
    try {
        await command.execute(interaction);
    } catch (error) {
        console.error(`Error executing ${interaction.commandName}:`, error);
        const errorMessage = { content: 'There was an error while executing this command!', ephemeral: true };
        if (interaction.replied || interaction.deferred) {
            await interaction.followUp(errorMessage);
        } else {
            await interaction.reply(errorMessage);
        }
    }
});

// Main startup function
async function main() {
    try {
        // Start Ollama service
        await ollamaManager.startOllama();
        
        // Login to Discord
        await client.login(DISCORD_TOKEN);
        console.log('Discord bot logged in successfully.');
    } catch (error) {
        console.error('Failed to start bot:', error.message);
        ollamaManager.stopOllama();
        process.exit(1);
    }
}

// Start the bot
main();