export type FeedSource = "Jadwal" | "Manual";
export type FeedEvent = {
  id: string;
  date: string;
  time: string;
  source: FeedSource;
  portion: number;
  result: "Selesai" | "Diproses";
};

export type FeederSnapshot = {
  connected: boolean;
  deviceIp: string;
  status: string;
  portion: number;
  mealsToday: number;
  lastMeal: string;
  level: number;
  schedules: string[];
  feeding: boolean;
  manualHeld: boolean;
  sensorOk: boolean;
  jamDetected: boolean;
  events: FeedEvent[];
};

export type ActionResult = { ok: boolean; message: string };
