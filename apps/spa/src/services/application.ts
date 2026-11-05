import pkg from "@packageJson";
import type { components } from "../api";
import { apiUrl } from "./paths";
declare const __BUILD_DATE__: string;
export type Metadata = components["schemas"]["Metadata"];
export const getVersion = (): string => {
    return pkg.version;
};
export const getBuildDate = (): string => {
    return new Date(__BUILD_DATE__).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};
export const getMetadata = (): Promise<Metadata> => {
    return fetch(apiUrl("metadata")).then((response) => {
        if (!response.ok)
            throw new Error(`GET /api/metadata responded ${response.status}`);
        return response.json();
    });
};
