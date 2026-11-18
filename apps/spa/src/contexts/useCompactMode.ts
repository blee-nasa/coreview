import { useStoredBoolean } from "./useStoredBoolean";

// Shared by the dashboard and archive; keeps the dashboard's original key so saved preferences carry over.
const COMPACT_STORAGE_KEY = "coreview.dashboard.compact";

export const useCompactMode = () => useStoredBoolean(COMPACT_STORAGE_KEY);
