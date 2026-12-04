import type { ActionResult, FeedEvent, FeedSource, FeederSnapshot } from "../types";

const API_BASE_URL = (import.meta.env.VITE_FEEDER_API_URL ?? "").trim().replace(/\/+$/, "");
const POLL_INTERVAL_MS = 2000;
const MAX_PORTION = 5;
const MAX_SCHEDULES = 4;
const MAX_MEALS_PER_DAY = 100;

const emptySnapshot: FeederSnapshot = {
  connected: false,
  deviceIp: "",
  status: "Belum terhubung",
  portion: 2,
  mealsToday: 0,
  lastMeal: "--:--",
  level: 0,
  schedules: [],
  feeding: false,
  manualHeld: false,
  sensorOk: false,
  jamDetected: false,
  events: [],
};

type DeviceStatus = Partial<FeederSnapshot>;
type ApiResult = { ok?: boolean; message?: string };

function asNumber(value: unknown, fallback: number, min: number, max: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.round(value)));
}

function readEvents(value: unknown): FeedEvent[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item): FeedEvent[] => {
    if (!item || typeof item !== "object") return [];
    const event = item as Partial<FeedEvent>;
    if (typeof event.id !== "string" || typeof event.time !== "string") return [];
    if (event.source !== "Manual" && event.source !== "Jadwal") return [];
    return [{
      id: event.id,
      date: typeof event.date === "string" ? event.date : "",
      time: event.time,
      source: event.source,
      portion: asNumber(event.portion, 1, 1, MAX_PORTION),
      result: event.result === "Diproses" ? "Diproses" : "Selesai",
    }];
  });
}

class NetworkFeederService {
  private snapshot: FeederSnapshot = emptySnapshot;
  private listeners = new Set<(snapshot: FeederSnapshot) => void>();
  private pollTimer: number | undefined;
  private polling = false;

  getSnapshot = (): FeederSnapshot => this.snapshot;

  subscribe = (listener: (snapshot: FeederSnapshot) => void): (() => void) => {
    const firstListener = this.listeners.size === 0;
    this.listeners.add(listener);
    listener(this.snapshot);

    if (firstListener) {
      void this.refresh();
      this.pollTimer = window.setInterval(() => { void this.refresh(); }, POLL_INTERVAL_MS);
    }

    return () => {
      this.listeners.delete(listener);
      if (this.listeners.size === 0 && this.pollTimer !== undefined) {
        window.clearInterval(this.pollTimer);
        this.pollTimer = undefined;
      }
    };
  };

  setPortion = async (portion: number): Promise<ActionResult> => {
    if (!Number.isInteger(portion) || portion < 1 || portion > MAX_PORTION) {
      return { ok: false, message: "Takaran harus antara 1 sampai 5 porsi." };
    }
    return this.send("/api/portion", { value: String(portion) });
  };

  setSchedules = async (schedules: string[]): Promise<ActionResult> => {
    const unique = [...new Set(schedules)].sort();
    const valid = unique.every((time) => /^([01]\d|2[0-3]):[0-5]\d$/.test(time));
    if (!valid || unique.length > MAX_SCHEDULES) {
      return { ok: false, message: "Jadwal harus berisi maksimal 4 waktu yang valid." };
    }
    return this.send("/api/schedules", { times: unique.length ? unique.join(",") : "off" });
  };

  feed = async (source: FeedSource = "Manual"): Promise<ActionResult> => {
    if (source !== "Manual") return { ok: false, message: "Pemberian terjadwal dijalankan oleh ESP32." };
    return this.send("/api/feed/start", {});
  };

  releaseManualFeed = async (): Promise<ActionResult> => this.send("/api/feed/release", {});

  private refresh = async (): Promise<void> => {
    if (!API_BASE_URL || this.polling) {
      if (!API_BASE_URL && this.snapshot.connected) this.update({ ...this.snapshot, connected: false });
      return;
    }

    this.polling = true;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 7000);
    try {
      const response = await fetch(`${API_BASE_URL}/api/status`, { cache: "no-store", signal: controller.signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json() as DeviceStatus;
      const schedules = Array.isArray(data.schedules)
        ? data.schedules.filter((time): time is string => typeof time === "string").slice(0, MAX_SCHEDULES)
        : [];
      const currentSchedules = this.snapshot.schedules;
      const schedulesUnchanged = schedules.length === currentSchedules.length
        && schedules.every((time, index) => time === currentSchedules[index]);
      this.update({
        connected: true,
        deviceIp: typeof data.deviceIp === "string" ? data.deviceIp : "",
        status: typeof data.status === "string" ? data.status : "Terhubung",
        portion: asNumber(data.portion, this.snapshot.portion, 1, MAX_PORTION),
        mealsToday: asNumber(data.mealsToday, this.snapshot.mealsToday, 0, MAX_MEALS_PER_DAY),
        lastMeal: typeof data.lastMeal === "string" ? data.lastMeal : "--:--",
        level: asNumber(data.level, this.snapshot.level, 0, 100),
        schedules: schedulesUnchanged ? currentSchedules : schedules,
        feeding: data.feeding === true,
        manualHeld: data.manualHeld === true,
        sensorOk: data.sensorOk === true,
        jamDetected: data.jamDetected === true,
        events: readEvents(data.events),
      });
    } catch {
      this.update({ ...this.snapshot, connected: false });
    } finally {
      window.clearTimeout(timeout);
      this.polling = false;
    }
  };

  private send = async (path: string, fields: Record<string, string>): Promise<ActionResult> => {
    if (!API_BASE_URL) {
      return { ok: false, message: "Atur VITE_FEEDER_API_URL di dashboard/.env.local, lalu mulai ulang dashboard." };
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch(`${API_BASE_URL}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(fields),
        signal: controller.signal,
      });
      const result = await response.json().catch(() => ({})) as ApiResult;
      await this.refresh();
      return {
        ok: response.ok && result.ok !== false,
        message: result.message ?? (response.ok ? "Perintah diterima ESP32." : "ESP32 menolak perintah."),
      };
    } catch {
      this.update({ ...this.snapshot, connected: false });
      return { ok: false, message: "ESP32 tidak merespons. Periksa koneksi Wi-Fi dan alamat IP perangkat." };
    } finally {
      window.clearTimeout(timeout);
    }
  };

  private update(next: FeederSnapshot): void {
    this.snapshot = next;
    this.listeners.forEach((listener) => listener(this.snapshot));
  }
}

export const feeder = new NetworkFeederService();
export const feederLimits = { maxPortion: MAX_PORTION, maxSchedules: MAX_SCHEDULES, maxMealsPerDay: MAX_MEALS_PER_DAY };
