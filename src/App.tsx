import { useEffect, useMemo, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { feeder, feederLimits } from "./services/feeder";
import type { FeedEvent, FeederSnapshot } from "./types";

type IconName = "feeder" | "grid" | "activity" | "calendar" | "settings" | "bell" | "chevron" | "wifi" | "bowl" | "clock" | "plus" | "minus" | "arrow" | "check" | "alert" | "search" | "filter" | "sun" | "more" | "close" | "trend";

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true as const };
  const paths: Record<IconName, ReactNode> = {
    feeder: <><path d="M7.5 3.5A1.5 1.5 0 0 1 9 2h6a1.5 1.5 0 0 1 1.5 1.5v7L14 15h-4l-2.5-4.5v-7Z" /><path d="M9 7h6M4 16.5h16c-.4 3.3-3.2 5.5-8 5.5s-7.6-2.2-8-5.5Z" /><circle cx="10" cy="4.8" r=".65" fill="currentColor" stroke="none" /><circle cx="13" cy="4.8" r=".65" fill="currentColor" stroke="none" /></>,
    grid: <><rect x="3.5" y="3.5" width="7" height="7" rx="2" /><rect x="13.5" y="3.5" width="7" height="7" rx="2" /><rect x="3.5" y="13.5" width="7" height="7" rx="2" /><rect x="13.5" y="13.5" width="7" height="7" rx="2" /></>,
    activity: <><path d="M3 12h4l2.3-6 4.1 12 2.4-6H21" /></>,
    calendar: <><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M7.5 3v4M16.5 3v4M3.5 9.5h17" /><path d="M8 13h2m4 0h2m-8 3.5h2" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1a1.8 1.8 0 1 1-2.5 2.5l-.1-.1a1.8 1.8 0 0 0-3 .9v.2a1.8 1.8 0 1 1-3.6 0v-.2a1.8 1.8 0 0 0-3-.9l-.1.1a1.8 1.8 0 1 1-2.5-2.5l.1-.1a1.8 1.8 0 0 0-.9-3h-.2a1.8 1.8 0 1 1 0-3.6h.2a1.8 1.8 0 0 0 .9-3l-.1-.1a1.8 1.8 0 1 1 2.5-2.5l.1.1a1.8 1.8 0 0 0 3-.9v-.2a1.8 1.8 0 1 1 3.6 0v.2a1.8 1.8 0 0 0 3 .9l.1-.1a1.8 1.8 0 1 1 2.5 2.5l-.1.1a1.8 1.8 0 0 0 .9 3h.2a1.8 1.8 0 1 1 0 3.6h-.2a1.8 1.8 0 0 0-.9 3Z" /></>,
    bell: <><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" /></>,
    chevron: <path d="m8 10 4 4 4-4" />,
    wifi: <><path d="M5 9.5a11 11 0 0 1 14 0M8 12.5a6.5 6.5 0 0 1 8 0M10.5 15.5a2.5 2.5 0 0 1 3 0M12 19h.01" /></>,
    bowl: <><path d="M4 12.5c.4 4.2 3.4 7 8 7s7.6-2.8 8-7H4Z" /><path d="M3 12.5h18M7 9c.8-1.2 1.5-1.2 2.3 0s1.5 1.2 2.3 0 1.5-1.2 2.3 0 1.5 1.2 2.3 0" /></>,
    clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3.5 2" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    minus: <path d="M5 12h14" />,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    alert: <><path d="M12 3 2.8 19a1.5 1.5 0 0 0 1.3 2.2h15.8a1.5 1.5 0 0 0 1.3-2.2L12 3Z" /><path d="M12 9v4m0 3h.01" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.3" /><path d="m16 16 4.5 4.5" /></>,
    filter: <><path d="M4 6h16M7 12h10m-7 6h4" /><circle cx="8" cy="6" r="1.3" fill="currentColor" stroke="none" /><circle cx="14" cy="12" r="1.3" fill="currentColor" stroke="none" /></>,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
    more: <><circle cx="5" cy="12" r="1" fill="currentColor" /><circle cx="12" cy="12" r="1" fill="currentColor" /><circle cx="19" cy="12" r="1" fill="currentColor" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    trend: <><path d="m4 16 5-5 3 3 7-8" /><path d="M14 6h5v5" /></>,
  };
  return <svg {...common}>{paths[name]}</svg>;
}

const navItems: { id: string; label: string; icon: IconName }[] = [
  { id: "overview", label: "Ringkasan", icon: "grid" },
  { id: "activity", label: "Aktivitas", icon: "activity" },
  { id: "program", label: "Program", icon: "calendar" },
  { id: "settings", label: "Pengaturan", icon: "settings" },
];

function getNextSchedule(schedules: string[]): { time: string; label: string } {
  const now = new Date();
  const current = now.getHours() * 60 + now.getMinutes();
  const next = schedules.map((time) => {
    const [hour, minute] = time.split(":").map(Number);
    return { time, minutes: hour * 60 + minute };
  }).find((item) => item.minutes > current);
  if (next) return { time: next.time, label: "Berikutnya hari ini" };
  if (schedules.length) return { time: schedules[0], label: "Berikutnya besok" };
  return { time: "--:--", label: "Belum ada jadwal" };
}

type ChartRange = "day" | "week";
type ActivityPoint = {
  key: string;
  label: string;
  detail: string;
  count: number;
  manual: number;
  scheduled: number;
  x: number;
  y: number;
};

function dateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function eventDate(event: FeedEvent): Date | null {
  const [day, month, year] = event.date.split("/").map(Number);
  const [hour, minute] = event.time.split(":").map(Number);
  if (![day, month, year, hour, minute].every(Number.isFinite) || year < 2000 || hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;
  const parsed = new Date(year, month - 1, day, hour, minute);
  return parsed.getFullYear() === year && parsed.getMonth() === month - 1 && parsed.getDate() === day
    ? parsed
    : null;
}

function buildActivityPoints(events: FeedEvent[], range: ChartRange): ActivityPoint[] {
  const now = new Date();
  const datedEvents = events.flatMap((event) => {
    const date = eventDate(event);
    return date ? [{ event, date }] : [];
  });

  const buckets = range === "day"
    ? Array.from({ length: 24 }, (_, hour) => {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour);
      const key = `${dateKey(date)}-${String(hour).padStart(2, "0")}`;
      const matching = datedEvents.filter(({ date: eventTime }) => dateKey(eventTime) === dateKey(date) && eventTime.getHours() === hour);
      return {
        key,
        label: String(hour).padStart(2, "0"),
        detail: date.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
        count: matching.length,
        manual: matching.filter(({ event }) => event.source === "Manual").length,
        scheduled: matching.filter(({ event }) => event.source === "Jadwal").length,
      };
    })
    : Array.from({ length: 7 }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6 + index);
      const key = dateKey(date);
      const matching = datedEvents.filter(({ date: eventTime }) => dateKey(eventTime) === key);
      return {
        key,
        label: date.toLocaleDateString("id-ID", { weekday: "short" }),
        detail: date.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long" }),
        count: matching.length,
        manual: matching.filter(({ event }) => event.source === "Manual").length,
        scheduled: matching.filter(({ event }) => event.source === "Jadwal").length,
      };
    });

  const maxValue = Math.max(0, ...buckets.map((bucket) => bucket.count));
  const yMax = Math.max(4, Math.ceil(maxValue / 2) * 2);
  return buckets.map((bucket, index) => ({
    ...bucket,
    x: (index / Math.max(1, buckets.length - 1)) * 400,
    y: 108 - (bucket.count / yMax) * 90,
  }));
}

function smoothPath(points: ActivityPoint[]): string {
  if (!points.length) return "";
  return points.slice(1).reduce((path, point, index) => {
    const previous = points[index];
    const middleX = (previous.x + point.x) / 2;
    return `${path} C ${middleX} ${previous.y}, ${middleX} ${point.y}, ${point.x} ${point.y}`;
  }, `M ${points[0].x} ${points[0].y}`);
}

function App() {
  const [snapshot, setSnapshot] = useState<FeederSnapshot>(() => feeder.getSnapshot());
  const [activeSection, setActiveSection] = useState("overview");
  const [draftSchedules, setDraftSchedules] = useState(snapshot.schedules);
  const [toast, setToast] = useState("");
  const [activitySearch, setActivitySearch] = useState("");
  const [manualPressed, setManualPressed] = useState(false);
  const [chartRange, setChartRange] = useState<ChartRange>("week");
  const [activeChartPoint, setActiveChartPoint] = useState<number | null>(null);
  const nextMeal = useMemo(() => getNextSchedule(snapshot.schedules), [snapshot.schedules]);
  const levelAvailable = snapshot.connected && snapshot.sensorOk;
  const levelIsLow = levelAvailable && snapshot.level <= 20;
  const chartPoints = useMemo(() => buildActivityPoints(snapshot.events, chartRange), [snapshot.events, chartRange]);
  const chartLine = useMemo(() => smoothPath(chartPoints), [chartPoints]);
  const chartFill = chartLine && chartPoints.length
    ? `${chartLine} L ${chartPoints[chartPoints.length - 1].x} 112 L ${chartPoints[0].x} 112 Z`
    : "";
  const chartTotal = chartRange === "day"
    ? snapshot.mealsToday
    : chartPoints.reduce((total, point) => total + point.count, 0);
  const chartYMax = Math.max(4, Math.ceil(Math.max(0, ...chartPoints.map((point) => point.count)) / 2) * 2);
  const selectedChartPoint = activeChartPoint === null ? null : chartPoints[activeChartPoint] ?? null;

  useEffect(() => feeder.subscribe((next) => setSnapshot({ ...next })), []);
  useEffect(() => setDraftSchedules(snapshot.schedules), [snapshot.schedules]);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showResult = (message: string) => setToast(message);
  const changePortion = (amount: number) => {
    void feeder.setPortion(snapshot.portion + amount).then((result) => showResult(result.message));
  };
  const saveSchedules = () => {
    void feeder.setSchedules(draftSchedules).then((result) => showResult(result.message));
  };
  const startFeeding = () => {
    if (manualPressed) return;
    setManualPressed(true);
    void feeder.feed("Manual").then((result) => {
      if (!result.ok) setManualPressed(false);
      showResult(result.message);
    });
  };
  const releaseFeeding = () => {
    if (!manualPressed) return;
    setManualPressed(false);
    void feeder.releaseManualFeed().then((result) => {
      if (!result.ok) showResult(result.message);
    });
  };
  const jumpTo = (id: string) => {
    setActiveSection(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const filteredEvents = snapshot.events.filter((event) =>
    `${event.date} ${event.time} ${event.source}`.toLowerCase().includes(activitySearch.toLowerCase()),
  );

  return (
    <div className="app-frame">
      <aside className="rail" aria-label="Navigasi utama">
        <div className="rail-nav">
          {navItems.map((item) => (
            <button
              className={`rail-button ${activeSection === item.id ? "active" : ""}`}
              key={item.id}
              onClick={() => jumpTo(item.id)}
              aria-label={item.label}
              title={item.label}
            >
              <Icon name={item.icon} size={19} />
            </button>
          ))}
        </div>

        <div className="rail-bottom">
          <button className="rail-button" aria-label="Bantuan" title="Bantuan" onClick={() => showResult("Atur alamat ESP32 melalui VITE_FEEDER_API_URL di dashboard/.env.local.")}>
            <span className="help-mark">?</span>
          </button>
          <div className="rail-avatar">L</div>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <a className="header-brand" href="#overview" aria-label="Smart Pet Feeder home" onClick={() => jumpTo("overview")}>
            <span className="brand-icon"><Icon name="feeder" size={22} /></span>
            <span className="brand-name">Smart Pet Feeder</span>
          </a>
          <nav className="top-nav" aria-label="Bagian dashboard">
            {navItems.map((item) => (
              <button key={item.id} className={activeSection === item.id ? "selected" : ""} onClick={() => jumpTo(item.id)}>{item.label}</button>
            ))}
          </nav>
          <div className="top-actions">
            <div className={`connection-status ${snapshot.connected ? "is-connected" : "is-disconnected"}`}><span className="status-dot" />{snapshot.connected ? "ESP32 terhubung" : "ESP32 offline"}</div>
            <button className="icon-button notification-button" aria-label="Notifikasi" onClick={() => showResult("Belum ada notifikasi baru.")}>
              <Icon name="bell" size={18} /><span className="notification-dot" />
            </button>
            <button className="account-button" onClick={() => showResult(snapshot.connected ? `Terhubung ke ESP32 di ${snapshot.deviceIp}.` : "Atur alamat ESP32 di dashboard/.env.local.")}>
              <span className="account-avatar">E</span>
              <span className="account-copy"><strong>ESP32 device</strong><small>{snapshot.connected ? snapshot.deviceIp : "Smart Pet Feeder"}</small></span>
              <Icon name="chevron" size={16} />
            </button>
          </div>
        </header>

        <div className="page-content" id="overview">
          <section className="welcome-row">
            <div>
              <p className="eyebrow">RINGKASAN PERANGKAT <span className="eyebrow-line" /></p>
              <h1>Welcome to Smart Pet Feeder</h1>
              <p className="welcome-copy">Pantau jadwal makan dan kondisi feeder dalam satu tempat.</p>
            </div>
            <div className="date-chip"><Icon name="calendar" size={16} />{new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long" })}</div>
          </section>

          <section className="dashboard-grid" aria-label="Ringkasan smart pet feeder">
            <article className="card level-card">
              <div className="card-heading">
                <div><p className="card-kicker">KONDISI WADAH</p><h2>Sisa pakan</h2></div>
                <button className="subtle-icon" aria-label="Info level pakan" onClick={() => showResult("Persentase level berdasarkan sensor ultrasonik pada firmware.")}><Icon name="more" /></button>
              </div>
              <div className="level-layout">
                <div className="level-ring" style={{ "--level": `${levelAvailable ? snapshot.level : 0}%` } as CSSProperties & { "--level": string }}>
                  <div className="level-ring-inner"><strong>{levelAvailable ? snapshot.level : "—"}<small>{levelAvailable ? "%" : ""}</small></strong><span>{levelAvailable ? "tersisa" : "pakan"}</span></div>
                </div>
                <div className="level-description">
                  <span className={`state-pill ${!levelAvailable || levelIsLow ? "warning" : "success"}`}><span className="tiny-dot" />{!snapshot.connected ? "Menunggu data" : !snapshot.sensorOk ? "Sensor error" : levelIsLow ? "Perlu diisi" : "Stok cukup"}</span>
                  <p>{!snapshot.connected ? "Hubungkan dashboard ke ESP32 untuk membaca level pakan." : !snapshot.sensorOk ? "Sensor ultrasonik belum memberikan pembacaan yang valid." : levelIsLow ? "Isi ulang wadah agar jadwal berikutnya tetap berjalan." : "Pakan masih cukup untuk jadwal terdekat."}</p>
                  <span className="muted-note"><Icon name="clock" size={14} /> {snapshot.connected ? "Data ESP32" : "Menunggu ESP32"} <span className="demo-tag">{snapshot.connected ? "live" : "offline"}</span></span>
                </div>
              </div>
              <div className="level-scale"><span>0%</span><div><i style={{ width: `${levelAvailable ? snapshot.level : 0}%` }} /></div><span>100%</span></div>
            </article>

            <article className="card quick-card">
              <div className="card-heading"><div><p className="card-kicker">HARI INI</p><h2>Aktivitas feeder</h2></div><span className="round-icon orange-icon"><Icon name="bowl" size={19} /></span></div>
              <div className="quick-metrics">
                <div className="metric-tile accent-tile"><span className="metric-label">Pemberian pakan</span><strong>{snapshot.connected ? snapshot.mealsToday : "—"}<small>{snapshot.connected ? " kali" : ""}</small></strong><span className="metric-foot"><span className="up-chip"><Icon name="trend" size={12} />hari ini</span></span></div>
                <div className="metric-tile"><span className="metric-label">Takaran tersimpan</span><strong>{snapshot.connected ? snapshot.portion : "—"}<small>{snapshot.connected ? " porsi" : ""}</small></strong><span className="metric-foot">Rentang 1–5 porsi</span></div>
                <div className="metric-tile"><span className="metric-label">Jadwal aktif</span><strong>{snapshot.connected ? snapshot.schedules.length : "—"}<small>{snapshot.connected ? " waktu" : ""}</small></strong><span className="metric-foot">Maksimal 4 jadwal</span></div>
                <div className="metric-tile"><span className="metric-label">Kondisi sensor</span><strong className="sensor-value">{!snapshot.connected ? "Offline" : snapshot.sensorOk ? "Normal" : "Periksa"}</strong><span className="metric-foot">Ultrasonik · tiap 5 detik</span></div>
              </div>
            </article>

            <article className="card chart-card">
              <div className="card-heading chart-heading"><div><p className="card-kicker">VISUALISASI LIVE</p><h2>Aktivitas pemberian</h2></div>
                <div className="chart-controls">
                  <span className={`chart-live-status ${snapshot.connected ? "is-live" : ""}`}><i />{snapshot.connected ? "LIVE" : "OFFLINE"}</span>
                  <div className="chart-range-switch" role="group" aria-label="Rentang grafik aktivitas">
                    <button className={chartRange === "day" ? "selected" : ""} aria-pressed={chartRange === "day"} onClick={() => { setChartRange("day"); setActiveChartPoint(null); }}>Hari ini</button>
                    <button className={chartRange === "week" ? "selected" : ""} aria-pressed={chartRange === "week"} onClick={() => { setChartRange("week"); setActiveChartPoint(null); }}>7 hari</button>
                  </div>
                </div>
              </div>
              <div className="chart-summary"><strong>{snapshot.connected ? chartTotal : "—"} <small>{snapshot.connected ? "kali" : ""}</small></strong><span className="summary-caption">{chartRange === "day" ? "pemberian hari ini" : "aktivitas tercatat · 7 hari"}<small>{snapshot.connected ? "diperbarui tiap 2 detik" : "menunggu ESP32"}</small></span></div>
              <div className="chart-area" onMouseLeave={() => setActiveChartPoint(null)}>
                <div className="chart-grid-lines"><i /><i /><i /></div>
                <div className="chart-y-labels"><span>{chartYMax}</span><span>{Math.ceil(chartYMax / 2)}</span><span>0</span></div>
                <svg viewBox="0 0 400 120" preserveAspectRatio="none" className="activity-chart" role="group" aria-label={`${chartRange === "day" ? "Grafik aktivitas hari ini" : "Grafik aktivitas tujuh hari terakhir"}; data dari riwayat pemberian ESP32`}>
                  <defs><linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#f4774c" stopOpacity=".24" /><stop offset="100%" stopColor="#f4774c" stopOpacity="0" /></linearGradient></defs>
                  {chartFill && <path className="chart-fill" d={chartFill} />}
                  {chartLine && <path className="chart-stroke" d={chartLine} />}
                  {chartPoints.map((point, index) => <g key={point.key} className={`chart-data-point ${activeChartPoint === index ? "is-active" : ""}`} onPointerEnter={() => setActiveChartPoint(index)} onFocus={() => setActiveChartPoint(index)} onBlur={() => setActiveChartPoint(null)} onClick={() => setActiveChartPoint(index)} role="button" tabIndex={0} aria-label={`${point.detail}: ${point.count} pemberian, ${point.manual} manual dan ${point.scheduled} terjadwal`}>
                    <circle cx={point.x} cy={point.y} r="9" className="chart-point-hit" />
                    <circle cx={point.x} cy={point.y} r="3.5" className="chart-point" />
                  </g>)}
                </svg>
                {selectedChartPoint && <div className="chart-tooltip" style={{ left: `${Math.min(90, Math.max(10, selectedChartPoint.x / 4))}%`, top: `${Math.max(22, selectedChartPoint.y / 1.2)}%` }}>
                  <strong>{selectedChartPoint.detail}</strong><span>{selectedChartPoint.count} kali pemberian</span><small>{selectedChartPoint.manual} manual · {selectedChartPoint.scheduled} terjadwal</small>
                </div>}
              </div>
              <div className="chart-x-labels">{chartRange === "day"
                ? [0, 4, 8, 12, 16, 20, 23].map((hour) => <span key={hour}>{String(hour).padStart(2, "0")}</span>)
                : chartPoints.map((point) => <span key={point.key}>{point.label}</span>)}</div>
              <p className="chart-footnote"><span className={`legend-dot ${snapshot.connected ? "live-dot" : ""}`} />{snapshot.connected ? "Data ESP32 diperbarui otomatis · grafik memakai maksimal 20 riwayat terbaru" : "Hubungkan ESP32 untuk melihat aktivitas aktual"}</p>
            </article>

            <article className="card control-card manual-card">
              <div className="card-heading"><div><p className="card-kicker">KONTROL PERANGKAT</p><h2>Pemberian manual</h2></div><div className="heading-tools"><span className="mode-badge manual-badge">MANUAL</span><span className="round-icon dark-icon"><Icon name="bowl" size={19} /></span></div></div>
              <p className="control-copy">Tekan dan tahan untuk membuka servo. Lepas tombol untuk menutup sesuai durasi minimum firmware.</p>
              <button
                className={`feed-button ${snapshot.feeding ? "is-feeding" : ""} ${manualPressed ? "is-pressed" : ""}`}
                disabled={!snapshot.connected}
                onPointerDown={(event) => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); startFeeding(); }}
                onPointerUp={(event) => { if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId); releaseFeeding(); }}
                onPointerCancel={releaseFeeding}
                onLostPointerCapture={releaseFeeding}
                onKeyDown={(event) => { if (event.key === " " || event.key === "Enter") { event.preventDefault(); if (!event.repeat) startFeeding(); } }}
                onKeyUp={(event) => { if (event.key === " " || event.key === "Enter") { event.preventDefault(); releaseFeeding(); } }}
                onBlur={releaseFeeding}
                aria-label="Tahan untuk membuka servo manual"
              >
                <span className="feed-button-icon"><Icon name={snapshot.feeding ? "check" : "bowl"} size={19} /></span>
                <span>{!snapshot.connected ? "Hubungkan ESP32 untuk memberi makan" : manualPressed ? "Servo terbuka — lepas untuk menutup" : snapshot.feeding ? "Pemberian sedang berlangsung…" : "Tahan untuk memberi makan"}</span>
                {!snapshot.feeding && <Icon name="arrow" size={17} />}
              </button>
              <div className="control-note"><span className="small-status-dot" /> ESP32 · minimal 15 dtk · batas 30 dtk</div>
            </article>

            <article className="card schedule-card automatic-card" id="program">
              <div className="card-heading"><div><p className="card-kicker">PROGRAM OTOMATIS</p><h2>Jadwal makan</h2></div><div className="heading-tools"><span className="mode-badge automatic-badge">OTOMATIS</span><span className="round-icon lilac-icon"><Icon name="clock" size={18} /></span></div></div>
              <div className="next-meal"><div className="next-icon"><Icon name="calendar" size={18} /></div><div><span className="small-label">{nextMeal.label}</span><strong>{nextMeal.time}</strong></div><span className="next-chip"><span className="tiny-dot" />Aktif</span></div>
              <div className="portion-row auto-portion-row">
                <div><span className="small-label">Porsi tiap jadwal</span><span className="portion-value">{snapshot.connected ? snapshot.portion : "—"}<small>{snapshot.connected ? " porsi" : ""}</small></span></div>
                <div className="stepper" aria-label="Atur porsi otomatis">
                  <button aria-label="Kurangi porsi otomatis" disabled={!snapshot.connected || snapshot.portion <= 1} onClick={() => changePortion(-1)}><Icon name="minus" size={16} /></button>
                  <span>{snapshot.portion}</span>
                  <button aria-label="Tambah porsi otomatis" disabled={!snapshot.connected || snapshot.portion >= feederLimits.maxPortion} onClick={() => changePortion(1)}><Icon name="plus" size={16} /></button>
                </div>
              </div>
              <div className="schedule-list">
                {snapshot.schedules.length ? snapshot.schedules.map((time, index) => (
                  <div className="schedule-row" key={`${time}-${index}`}><span className="schedule-index">0{index + 1}</span><span className="schedule-time">{time}</span><span className="schedule-meta">{index === 0 ? "Pagi" : index === 1 ? "Sore" : "Terjadwal"}</span><span className="schedule-indicator" /></div>
                )) : <div className="empty-schedule">{snapshot.connected ? "Belum ada jadwal otomatis." : "Menunggu koneksi ESP32."}</div>}
              </div>
              <button className="text-action" onClick={() => jumpTo("settings")}>Kelola jadwal <Icon name="arrow" size={15} /></button>
            </article>

            <article className="card device-card">
              <div className="card-heading"><div><p className="card-kicker">KONEKSI & KEAMANAN</p><h2>Perangkat</h2></div><span className="round-icon mint-icon"><Icon name="wifi" size={19} /></span></div>
              <div className="device-info-row"><div className="device-illustration"><div className={`device-led ${snapshot.connected ? "is-online" : ""}`} /><Icon name="bowl" size={31} /></div><div className="device-copy"><strong>Smart Pet Feeder</strong><span><i className={snapshot.connected ? "online-dot" : "offline-dot"} />{snapshot.connected ? `Terhubung · ${snapshot.deviceIp}` : "Menunggu koneksi ESP32"}</span></div><span className="device-chevron"><Icon name="chevron" size={17} /></span></div>
              <div className="device-details"><div><span>Status jaringan</span><strong><span className={`status-dot ${snapshot.connected ? "green" : "amber"}`} />{snapshot.connected ? "Terhubung" : "Tidak terhubung"}</strong></div><div><span>Sensor pakan</span><strong>{!snapshot.connected ? "Offline" : snapshot.sensorOk ? "Normal" : "Periksa"}</strong></div><div><span>Deteksi kemacetan</span><strong>{!snapshot.connected ? "—" : snapshot.jamDetected ? "Terdeteksi" : "Tidak ada"}</strong></div></div>
              <button className="device-link" onClick={() => showResult(snapshot.connected ? `ESP32 aktif di ${snapshot.deviceIp}.` : "Atur VITE_FEEDER_API_URL di dashboard/.env.local, lalu mulai ulang dashboard.")}>Panduan koneksi <Icon name="arrow" size={15} /></button>
            </article>

            <article className="card activity-card" id="activity">
              <div className="activity-header">
                <div><p className="card-kicker">RIWAYAT PERANGKAT</p><h2>Aktivitas terbaru</h2></div>
                <div className="activity-tools"><label className="search-box"><Icon name="search" size={16} /><input aria-label="Cari aktivitas" value={activitySearch} onChange={(event) => setActivitySearch(event.target.value)} placeholder="Cari aktivitas" /></label><button className="filter-button" onClick={() => setActivitySearch("")}><Icon name="filter" size={15} /> Reset</button></div>
              </div>
              <div className="activity-table-wrap">
                <table className="activity-table">
                  <thead><tr><th>Waktu</th><th>Aktivitas</th><th>Takaran</th><th>Status</th><th aria-label="Menu" /></tr></thead>
                  <tbody>
                    {filteredEvents.length ? filteredEvents.slice(0, 5).map((event) => <ActivityRow key={event.id} event={event} />) : <tr><td colSpan={5} className="no-results">Tidak ada aktivitas yang cocok.</td></tr>}
                  </tbody>
                </table>
              </div>
              <div className="activity-footer"><span>Menampilkan {Math.min(filteredEvents.length, 5)} dari {filteredEvents.length} aktivitas perangkat</span><button onClick={() => jumpTo("activity")}>Lihat riwayat <Icon name="arrow" size={14} /></button></div>
            </article>
          </section>

          <section className="program-editor" id="settings" aria-label="Pengaturan jadwal">
            <div className="editor-title"><div><p className="card-kicker">PENGATURAN PROGRAM</p><h2>Atur jadwal otomatis</h2><p className="editor-copy">Jadwal disimpan langsung ke ESP32 dan dijalankan otomatis.</p></div><span className="editor-icon"><Icon name="sun" size={20} /></span></div>
            <div className="editor-list">
              {draftSchedules.map((time, index) => (
                <div className="editor-time-row" key={`draft-${index}`}><span className="editor-number">{String(index + 1).padStart(2, "0")}</span><label><span>Waktu {index + 1}</span><input type="time" value={time} onChange={(event) => setDraftSchedules((items) => items.map((item, itemIndex) => itemIndex === index ? event.target.value : item))} /></label><button className="remove-time" aria-label={`Hapus waktu ${time}`} onClick={() => setDraftSchedules((items) => items.filter((_, itemIndex) => itemIndex !== index))}><Icon name="close" size={17} /></button></div>
              ))}
              {draftSchedules.length < feederLimits.maxSchedules && <button className="add-time" onClick={() => setDraftSchedules((items) => [...items, "12:00"])}><Icon name="plus" size={16} /> Tambah waktu makan</button>}
            </div>
            <div className="editor-footer"><span><Icon name="alert" size={15} /> Simpan untuk mengirim jadwal ke ESP32.</span><button className="save-button" disabled={!snapshot.connected} onClick={saveSchedules}>Simpan jadwal <Icon name="arrow" size={15} /></button></div>
          </section>

          <footer className="page-footer"><span>Smart Pet Feeder</span><span>Kontrol lokal · ESP32 melalui Wi-Fi</span></footer>
        </div>
      </main>
      {toast && <div className="toast" role="status"><span className="toast-check"><Icon name="check" size={15} /></span>{toast}<button aria-label="Tutup notifikasi" onClick={() => setToast("")}><Icon name="close" size={15} /></button></div>}
    </div>
  );
}

function ActivityRow({ event }: { event: FeedEvent }) {
  return <tr><td><span className="table-date">{event.date}</span><span className="table-time">{event.time}</span></td><td><span className={`table-activity-icon ${event.source === "Jadwal" ? "scheduled" : "manual"}`}><Icon name={event.source === "Jadwal" ? "calendar" : "bowl"} size={15} /></span><strong>{event.source === "Jadwal" ? "Pemberian terjadwal" : "Pemberian manual"}</strong></td><td>{event.portion} porsi</td><td><span className={`table-status ${event.result === "Selesai" ? "complete" : "pending"}`}><i />{event.result}</span></td><td><button className="row-more" aria-label="Opsi aktivitas"><Icon name="more" size={17} /></button></td></tr>;
}

export default App;
