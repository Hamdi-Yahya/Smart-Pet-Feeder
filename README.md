# Smart Pet Feeder Dashboard

Dashboard UI built with React, TypeScript, and Vite. It follows the current feeder firmware's portion range (1–5), default schedule (07:00 and 17:00), maximum of four schedule times, low-feed threshold (20%), and daily cap (100 feedings).

## Run locally

1. Install Node.js (LTS is recommended).
2. Open PowerShell in this `dashboard` folder (`D:\Semester 5\IoT\UAS\dashboard`).
3. Install the web dependencies:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL Vite prints, usually `http://localhost:5173`.

If PowerShell blocks `npm`, use `npm.cmd install` and `npm.cmd run dev`.

To create and preview a production build, run `npm run build` and then `npm run preview`.

## Connect to the ESP32

The dashboard talks to the ESP32 over HTTP on the same Wi-Fi network. The firmware sketch is `../Smart_Pet_Feeder_Fase1_Fix_Buzzer_Limit.ino` and exposes status, manual feeding, portion, and schedule endpoints. Blynk is no longer used.

1. Upload the sketch to an **ESP32 Dev Module** from Arduino IDE and open Serial Monitor at `115200` baud.
2. Wait for Wi-Fi to connect, then copy the IP printed after `[WIFI] IP dashboard`.
3. Copy `.env.example` to `.env.local` and set `VITE_FEEDER_API_URL` to that IP, for example `http://192.168.1.42`.
4. Start or restart the dashboard with `npm run dev -- --host 0.0.0.0` and open the Vite URL in a browser on the same network.

The dashboard polls live device status every two seconds. The activity chart uses event timestamps from the latest 20 feed events kept in ESP32 memory; use the chart controls to view today by hour or the last seven days. This history clears when the ESP32 restarts, so the chart shows the events currently available from the device rather than a persistent archive.
