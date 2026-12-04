import { GoogleGenAI } from "@google/genai";
import { getChatCooldownMs } from "./config.js";
import { getUserPersonality } from "./database.js";
import { buildSystemInstruction } from "./instructions.js";
import { DEFAULT_PERSONALITY } from "./personality.js";

const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const MAX_REPLY_LENGTH = 1900;
const cooldowns = new Map();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const splitMessage = (text) => {
  const chunks = [];
  let remaining = text.trim();

  while (remaining.length > MAX_REPLY_LENGTH) {
    let splitAt = remaining.lastIndexOf("\n", MAX_REPLY_LENGTH);
    if (splitAt < MAX_REPLY_LENGTH * 0.5) {
      splitAt = remaining.lastIndexOf(" ", MAX_REPLY_LENGTH);
    }
    if (splitAt < MAX_REPLY_LENGTH * 0.5) splitAt = MAX_REPLY_LENGTH;

    chunks.push(remaining.slice(0, splitAt).trim());
    remaining = remaining.slice(splitAt).trim();
  }

  if (remaining) chunks.push(remaining);
  return chunks;
};

export default function chatbot(client) {
  client.on("messageCreate", async (message) => {
    if (!message.inGuild() || message.author.bot) return;
    if (message.guildId !== process.env.DISCORD_GUILD_ID) return;
    if (!client.user || !message.mentions.has(client.user)) return;

    const mentionPattern = new RegExp(`<@!?${client.user.id}>`, "g");
    const question = message.content.replace(mentionPattern, "").trim();

    if (!question) {
      await message.reply({
        content: "Hai! Sebutkan pertanyaanmu setelah me-mention bot.",
        allowedMentions: { parse: [] },
      });
      return;
    }

    const cooldownMs = getChatCooldownMs();
    const now = Date.now();
    for (const [key, expiresAt] of cooldowns) {
      if (expiresAt <= now) cooldowns.delete(key);
    }

    const cooldownKey = `${message.guildId}:${message.author.id}`;
    const availableAt = cooldowns.get(cooldownKey) ?? 0;

    if (now < availableAt) {
      await message.reply({
        content: `Tunggu ${Math.ceil((availableAt - now) / 1000)} detik sebelum bertanya lagi.`,
        allowedMentions: { parse: [] },
      });
      return;
    }

    cooldowns.set(cooldownKey, now + cooldownMs);
    await message.channel.sendTyping().catch(() => {});

    try {
      const preference = getUserPersonality(message.author.id);
      const response = await ai.models.generateContent({
        model: MODEL,
        contents: [{ role: "user", parts: [{ text: question }] }],
        config: {
          systemInstruction: buildSystemInstruction({
            personality: preference?.style ?? DEFAULT_PERSONALITY,
            verbosity: preference?.verbosity ?? "balanced",
            guildName: message.guild.name,
          }),
        },
      });

      const answer = response.text?.trim();
      if (!answer) throw new Error("Model mengembalikan jawaban kosong.");

      const chunks = splitMessage(answer);
      for (const [index, chunk] of chunks.entries()) {
        const options = { content: chunk, allowedMentions: { parse: [] } };
        if (index === 0) await message.reply(options);
        else await message.channel.send(options);
      }
    } catch (error) {
      console.error("Gagal memproses pesan AI:", error.message);
      await message
        .reply({
          content: "Maaf, bot sedang mengalami kendala. Coba lagi nanti.",
          allowedMentions: { parse: [] },
        })
        .catch(() => {});
    }
  });
}
