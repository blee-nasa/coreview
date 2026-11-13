export interface BadgeConfig {
  text: string;
  abbreviation: string;
  color: string;
}

/** Looks up a backend value's badge, falling back to a neutral badge showing the raw value. */
export const badgeFor = (config: Record<string, BadgeConfig>, value?: string | null): BadgeConfig => {
  const key = value || "Unknown";
  return Object.prototype.hasOwnProperty.call(config, key)
    ? config[key]
    : { text: key, abbreviation: key, color: "var(--color-gray)" };
};
