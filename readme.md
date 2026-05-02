# Discord Bot with AI Integration

A Discord bot built with Node.js and discord.js that integrates with Ollama for local AI conversations. The bot automatically manages Ollama service and maintains persistent conversation history.

## Features

- 🤖 **AI Chat Integration** - Ask questions and have conversations with a local AI model
- 💾 **Persistent Memory** - Conversation history is saved locally and survives bot restarts
- 🚀 **Auto Ollama Management** - Automatically starts/stops Ollama service with the bot
- ⚡ **Slash Commands** - Modern Discord slash command interface
- 📦 **Local Deployment** - Runs entirely on your machine with no cloud dependencies

## Setup

1. **Install Ollama** (if not already installed):
   - Download from [ollama.ai](https://ollama.ai)
   - Pull the model: `ollama pull qwen3.5:4b`

2. **Install Node.js dependencies:**
```bash
npm install
```

3. **Configure environment variables** in `.env`:
```
DISCORD_BOT_TOKEN=your_bot_token
DISCORD_APP_ID=your_app_id
DISCORD_PUBLIC_KEY=your_public_key
OLLAMA_HOST=http://localhost:11434
OLLAMA_MODEL=qwen3.5:4b
```

4. **Run the bot:**
```bash
npm start
```

The bot will automatically:
- Start Ollama service (if not already running)
- Connect to Discord
- Register slash commands
- Begin accepting commands

## Commands

- `/ping` - Check bot latency with response time
- `/ask <question>` - Ask the AI a question with conversation context

## How It Works

### Conversation Memory
- Each user's conversation per channel is stored in `storage/` as JSON files
- Limited to 50 messages per user per channel to manage memory usage
- History is automatically loaded when you use `/ask` again
- Survives both bot and Ollama restarts

### File Structure
```
test-bot/
├── bot.js              # Main bot startup & Discord management
├── cmd/                # Slash commands
│   ├── ping.js         # Ping command
│   └── ask.js          # AI chat command with Ollama integration
├── ollama/
│   ├── ollama.js       # Ollama service management
│   └── storage.js      # Conversation persistence
├── storage/            # Conversation history (auto-created)
│   └── [userID-channelID].json
├── package.json
├── .env
└── readme.md
```

## Troubleshooting

**Bot doesn't respond:**
- Make sure Ollama is running: `ollama serve`
- Check that the model is available: `ollama list`
- Verify `.env` variables are correct

**Conversation not remembered:**
- Check `storage/` folder has JSON files
- Ensure bot has read message history permission

**Ollama starts but bot doesn't connect:**
- Wait a few seconds for Ollama to fully start
- Check internet connection (for model downloads)
- Try running: `ollama serve` manually first

## Requirements

- Node.js 18+
- Ollama with qwen3.5:4b model
- Discord bot token with slash command permissions
- 8GB+ RAM (configured for Ollama)

## Performance Notes

- Model: qwen3.5:4b (local, ~4GB)
- Max conversation history: 50 messages per user per channel
- Responses may take 10-30 seconds depending on GPU

## Invite URL

Replace `YOUR_APP_ID` with your actual app ID:
```
https://discord.com/api/oauth2/authorize?client_id=YOUR_APP_ID&permissions=0&scope=bot%20applications.commands
```

## Stopping the Bot

Press `Ctrl+C` in the terminal. The bot will:
1. Stop Ollama service
2. Disconnect from Discord
3. Save any pending conversations

## License

MIT
