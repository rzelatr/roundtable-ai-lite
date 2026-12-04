import "dotenv/config";

import { Client, GatewayIntentBits } from "discord.js";
import chatbot from "./chatbot.js";
import personalityCommands from "./personalityCommands.js";

if (!process.env.DISCORD_TOKEN) {
  throw new Error("DISCORD_TOKEN belum diisi. Periksa file .env.");
}

if (!process.env.GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY belum diisi. Periksa file .env.");
}

if (!process.env.DISCORD_GUILD_ID) {
  throw new Error("DISCORD_GUILD_ID belum diisi. Periksa file .env.");
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

chatbot(client);
personalityCommands(client);

client.once("ready", (readyClient) => {
  console.log(`Bot aktif sebagai ${readyClient.user.tag}`);
});

client.login(process.env.DISCORD_TOKEN);
