const { SlashCommandBuilder } = require('discord.js');

module.exports = {
    // Command data for registration
    data: new SlashCommandBuilder()
        .setName('ping')
        .setDescription('Replies with Pong! and shows response time'),
    
    // Command execution handler
    async execute(interaction) {
        const sent = await interaction.reply({ content: 'Pinging...', fetchReply: true });
        const timeTaken = sent.createdTimestamp - interaction.createdTimestamp;
        await interaction.editReply(`Pong! 🏓 Response time: ${timeTaken}ms`);
    }
};
