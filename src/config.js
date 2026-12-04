import "dotenv/config";

export const getChatCooldownMs = () => {
  const value = Number(process.env.CHAT_COOLDOWN_MS ?? 5000);
  return Number.isFinite(value) && value >= 0 ? value : 5000;
};
