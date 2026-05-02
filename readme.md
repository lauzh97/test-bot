# Discord Bot

A simple Discord bot with slash commands built with Node.js and discord.js.

## Setup

1. Install Node.js dependencies:
```bash
npm install
```

2. Make sure your `.env` file contains:
- `DISCORD_BOT_TOKEN` - Your bot token
- `DISCORD_APP_ID` - Your application ID
- `DISCORD_PUBLIC_KEY` - Your public key (for interactions)

3. Run the bot:
```bash
npm start
```

Or in development mode with auto-reload:
```bash
npm run dev
```

## Commands

- `/ping` - Replies with "Pong! 🏓"

## Notes

- The bot will automatically register slash commands on startup
- Make sure to invite the bot to your server with the `applications.commands` scope

## Invite URL

Replace YOUR_APP_ID with your actual app ID:
```
https://discord.com/api/oauth2/authorize?client_id=YOUR_APP_ID&permissions=0&scope=bot%20applications.commands
```
