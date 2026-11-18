export interface BadgeConfig {
  text: string;
  abbreviation: string;
  color: string;
}

export const badgeFor = (config: Record<string, BadgeConfig>, value?: string | null): BadgeConfig => {
  const key = value || "Unknown";
  return Object.prototype.hasOwnProperty.call(config, key)
    ? config[key]
    : { text: key, abbreviation: key, color: "var(--color-gray)" };
};
