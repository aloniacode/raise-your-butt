import { readFile } from "fs/promises";
import { signal, Storage } from "nsh";
import { Application } from "nsh/desktop";

export type OverlayMode = "auto" | "manual";
export type Theme = "light" | "dark" | "system";

export const DEFAULT_INTERVAL = 30;
export const DEFAULT_INTENSITY = 5;
export const DEFAULT_OVERLAY_MODE: OverlayMode = "auto";
export const DEFAULT_OVERLAY_DURATION = 5;
export const INTERVAL_MIN = 1;
export const INTERVAL_MAX = 180;
export const INTENSITY_MIN = 1;
export const INTENSITY_MAX = 10;
export const DURATION_MIN = 2;
export const DURATION_MAX = 30;

const SETTINGS_KEY = "settings";
const THEME_KEY = "theme";

export const interval = signal(DEFAULT_INTERVAL);
export const intensity = signal(DEFAULT_INTENSITY);
export const overlayMode = signal<OverlayMode>(DEFAULT_OVERLAY_MODE);
export const overlayDuration = signal(DEFAULT_OVERLAY_DURATION);
export const paused = signal(false);
export const autostart = signal(false);
export const theme = signal<Theme>("system");
/** False until the stored settings have been read, so the save effect never
 * writes defaults over them. */
export const loaded = signal(false);

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, Math.round(value)));

export interface StoredSettings {
  interval: number;
  intensity: number;
  overlayMode: OverlayMode;
  overlayDuration: number;
  paused: boolean;
}

export function readSettings(raw: string | null): StoredSettings | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<StoredSettings>;
    return {
      interval: clamp(Number(value.interval ?? DEFAULT_INTERVAL), INTERVAL_MIN, INTERVAL_MAX),
      intensity: clamp(Number(value.intensity ?? DEFAULT_INTENSITY), INTENSITY_MIN, INTENSITY_MAX),
      overlayMode: value.overlayMode === "manual" ? "manual" : "auto",
      overlayDuration: clamp(
        Number(value.overlayDuration ?? DEFAULT_OVERLAY_DURATION),
        DURATION_MIN,
        DURATION_MAX,
      ),
      paused: Boolean(value.paused ?? false),
    };
  } catch {
    return null;
  }
}

/** Follows the system's login item (the registry on Windows), which is the
 * source of truth: the switch shows what the system accepted. */
export function setAutostart(enabled: boolean) {
  autostart.set(enabled);
  Application.setLaunchAtLogin(enabled)
    .then(() => Application.launchAtLogin())
    .then(autostart.set)
    .catch(() => {
      Application.launchAtLogin()
        .then(autostart.set)
        .catch(() => autostart.set(false));
    });
}

export function settingsJson(): string {
  return JSON.stringify({
    interval: interval(),
    intensity: intensity(),
    overlayMode: overlayMode(),
    overlayDuration: overlayDuration(),
    paused: paused(),
  } satisfies StoredSettings);
}

export function applySettings(value: StoredSettings) {
  interval.set(value.interval);
  intensity.set(value.intensity);
  overlayMode.set(value.overlayMode);
  overlayDuration.set(value.overlayDuration);
  paused.set(value.paused);
}

/** The store the Tauri build kept beside this one (tauri-plugin-store). */
const TAURI_STORE = "com.raiseyourbutt.app/settings.json";

async function readTauriStore(): Promise<StoredSettings | null> {
  try {
    const appData = process.env.APPDATA;
    if (!appData) return null;
    const raw = await readFile(`${appData}/${TAURI_STORE}`, "utf8");
    const value = JSON.parse(raw) as Record<string, unknown>;
    if (typeof value.interval_min !== "number" && typeof value.intensity !== "number") return null;
    return {
      interval: clamp(Number(value.interval_min ?? DEFAULT_INTERVAL), INTERVAL_MIN, INTERVAL_MAX),
      intensity: clamp(Number(value.intensity ?? DEFAULT_INTENSITY), INTENSITY_MIN, INTENSITY_MAX),
      overlayMode: value.overlay_mode === "manual" ? "manual" : "auto",
      overlayDuration: clamp(
        Number(value.overlay_duration_sec ?? DEFAULT_OVERLAY_DURATION),
        DURATION_MIN,
        DURATION_MAX,
      ),
      paused: Boolean(value.paused ?? false),
    };
  } catch {
    return null;
  }
}

/** Reads both persisted values, carrying the Tauri build's store over on the
 * first launch of this one; that launch is told apart so the app opens its
 * settings window once. */
export async function loadStored(): Promise<{ firstRun: boolean }> {
  const [rawSettings, rawTheme] = await Promise.all([
    Storage.getItem(SETTINGS_KEY),
    Storage.getItem(THEME_KEY),
  ]);
  let stored = readSettings(rawSettings);
  const firstRun = stored === null;
  if (!stored) stored = await readTauriStore();
  if (stored) applySettings(stored);
  if (rawTheme === "light" || rawTheme === "dark" || rawTheme === "system") {
    theme.set(rawTheme);
  }
  return { firstRun };
}

export const SETTINGS_STORAGE_KEY = SETTINGS_KEY;
export const THEME_STORAGE_KEY = THEME_KEY;
