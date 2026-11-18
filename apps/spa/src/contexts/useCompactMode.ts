import { useStoredBoolean } from "./useStoredBoolean";

const ORIGINAL_DASHBOARD_COMPACT_KEY = "coreview.dashboard.compact";

export const useCompactMode = () => useStoredBoolean(ORIGINAL_DASHBOARD_COMPACT_KEY);
