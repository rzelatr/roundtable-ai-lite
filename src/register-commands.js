import "dotenv/config";

import {
  REST,
  Routes,
  SlashCommandBuilder,
} from "discord.js";

const token = process.env.DISCORD_TOKEN;
const clientId = process.env.DISCORD_CLIENT_ID;
const guildId = process.env.DISCORD_GUILD_ID;

if (!token || !clientId || !guildId) {
  throw new Error(
    "Isi DISCORD_TOKEN, DISCORD_CLIENT_ID, dan DISCORD_GUILD_ID di file .env terlebih dahulu.",
  );
}

const commands = [
  new SlashCommandBuilder()
    .setName("set-personality")
    .setDescription("Atur gaya dan panjang jawaban AI untuk akunmu")
    .addStringOption((option) =>
      option
        .setName("style")
        .setDescription("Pilih gaya komunikasi")
        .setRequired(true)
        .addChoices(
          { name: "Santai", value: "casual" },
          { name: "Formal", value: "formal" },
          { name: "Profesional", value: "professional" },
        ),
    )
    .addStringOption((option) =>
      option
        .setName("verbosity")
        .setDescription("Pilih panjang jawaban")
        .setRequired(true)
        .addChoices(
          { name: "Singkat", value: "short" },
          { name: "Seimbang", value: "balanced" },
          { name: "Detail", value: "detailed" },
        ),
    )
    .toJSON(),
  new SlashCommandBuilder()
    .setName("personality")
    .setDescription("Lihat gaya dan panjang jawaban AI yang digunakan")
    .toJSON(),
  new SlashCommandBuilder()
    .setName("reset-personality")
    .setDescription("Kembalikan personality ke pengaturan default")
    .toJSON(),
];

const rest = new REST({ version: "10" }).setToken(token);
const route = Routes.applicationGuildCommands(clientId, guildId);

try {
  await rest.put(route, { body: commands });
  console.log(`Slash command terdaftar di server ${guildId}.`);
} catch (error) {
  console.error("Gagal mendaftarkan slash command:", error.message);
  process.exitCode = 1;
}
