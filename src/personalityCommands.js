import { MessageFlags } from "discord.js";
import {
  getUserPersonality,
  resetUserPersonality,
  setUserPersonality,
} from "./database.js";
import { DEFAULT_PERSONALITY } from "./personality.js";

const STYLE_NAMES = {
  casual: "Santai",
  formal: "Formal",
  professional: "Profesional",
};

const VERBOSITY_NAMES = {
  short: "Singkat",
  balanced: "Seimbang",
  detailed: "Detail",
};

const ephemeral = { flags: MessageFlags.Ephemeral };

export default function personalityCommands(client) {
  client.on("interactionCreate", async (interaction) => {
    if (!interaction.isChatInputCommand()) return;
    if (!interaction.inGuild() || interaction.guildId !== process.env.DISCORD_GUILD_ID) return;

    try {
      if (interaction.commandName === "set-personality") {
        const style = interaction.options.getString("style", true);
        const verbosity = interaction.options.getString("verbosity", true);
        setUserPersonality(interaction.user.id, style, verbosity);

        await interaction.reply({
          ...ephemeral,
          content: `Personality diperbarui. Gaya: **${STYLE_NAMES[style]}** • Panjang jawaban: **${VERBOSITY_NAMES[verbosity]}**.`,
        });
        return;
      }

      if (interaction.commandName === "personality") {
        const preference = getUserPersonality(interaction.user.id);
        const defaultStyle = DEFAULT_PERSONALITY;
        const style = preference?.style ?? defaultStyle;
        const verbosity = preference?.verbosity ?? "balanced";
        const source = preference ? "preferensi akunmu" : "default bot";

        await interaction.reply({
          ...ephemeral,
          content: `Personality yang digunakan (${source}):\n- Gaya: **${STYLE_NAMES[style] ?? STYLE_NAMES.casual}**\n- Panjang jawaban: **${VERBOSITY_NAMES[verbosity] ?? VERBOSITY_NAMES.balanced}**`,
        });
        return;
      }

      if (interaction.commandName === "reset-personality") {
        const deleted = resetUserPersonality(interaction.user.id);
        const defaultStyle = STYLE_NAMES[DEFAULT_PERSONALITY];

        await interaction.reply({
          ...ephemeral,
          content: deleted
            ? `Preferensimu direset. Bot kembali memakai gaya default **${defaultStyle}** dan panjang jawaban **Seimbang**.`
            : `Kamu sudah memakai pengaturan default: gaya **${defaultStyle}** dan panjang jawaban **Seimbang**.`,
        });
      }
    } catch (error) {
      console.error("Gagal memproses command personality:", error.message);
      const response = {
        ...ephemeral,
        content: "Terjadi kendala saat mengatur personality. Coba lagi nanti.",
      };

      if (interaction.replied || interaction.deferred) {
        await interaction.followUp(response).catch(() => {});
      } else {
        await interaction.reply(response).catch(() => {});
      }
    }
  });
}
