import os from "node:os";
import { statfs } from "node:fs/promises";

export type RadarHost = {
  hostname: string;
  platform: string;
  release: string;
  arch: string;
  cpuModel: string;
  cpuCores: number;
  cpuSpeedMhz: number;
  loadAvg: [number, number, number];
  cpuUsagePct: number;
  memTotalGb: number;
  memFreeGb: number;
  memUsedPct: number;
  uptimeHours: number;
  nodeVersion: string;
  disk: { totalGb: number; freeGb: number; usedPct: number } | null;
  network: Array<{ name: string; address: string; family: string }>;
  sampledAt: string;
  timezone: string;
};

let previousCpu = os.cpus().map((cpu) => cpu.times);

function cpuUsage(): number {
  const current = os.cpus().map((cpu) => cpu.times);
  let idleDelta = 0;
  let totalDelta = 0;
  current.forEach((times, index) => {
    const prev = previousCpu[index];
    if (!prev) return;
    const idle = times.idle - prev.idle;
    const total =
      times.user - prev.user +
      times.nice - prev.nice +
      times.sys - prev.sys +
      times.irq - prev.irq +
      times.idle - prev.idle;
    idleDelta += idle;
    totalDelta += total;
  });
  previousCpu = current;
  if (totalDelta <= 0) {
    const load = os.loadavg()[0];
    return Math.min(100, Math.round((load / Math.max(1, os.cpus().length)) * 100));
  }
  return Math.max(0, Math.min(100, Math.round(((totalDelta - idleDelta) / totalDelta) * 100)));
}

export async function readHostRadar(): Promise<RadarHost> {
  const cpus = os.cpus();
  const total = os.totalmem();
  const free = os.freemem();
  let disk: RadarHost["disk"] = null;
  try {
    const stats = await statfs("/");
    const totalBytes = stats.blocks * stats.bsize;
    const freeBytes = stats.bavail * stats.bsize;
    disk = {
      totalGb: Number((totalBytes / 1024 ** 3).toFixed(1)),
      freeGb: Number((freeBytes / 1024 ** 3).toFixed(1)),
      usedPct: Math.round(((totalBytes - freeBytes) / totalBytes) * 100),
    };
  } catch {
    disk = null;
  }

  const network: RadarHost["network"] = [];
  for (const [name, entries] of Object.entries(os.networkInterfaces())) {
    for (const entry of entries ?? []) {
      if (!entry.internal && entry.family === "IPv4") {
        network.push({ name, address: entry.address, family: entry.family });
      }
    }
  }

  return {
    hostname: os.hostname(),
    platform: os.type(),
    release: os.release(),
    arch: os.arch(),
    cpuModel: cpus[0]?.model?.trim() ?? "Unknown CPU",
    cpuCores: cpus.length,
    cpuSpeedMhz: cpus[0]?.speed ?? 0,
    loadAvg: os.loadavg() as [number, number, number],
    cpuUsagePct: cpuUsage(),
    memTotalGb: Number((total / 1024 ** 3).toFixed(1)),
    memFreeGb: Number((free / 1024 ** 3).toFixed(1)),
    memUsedPct: Math.round(((total - free) / total) * 100),
    uptimeHours: Number((os.uptime() / 3600).toFixed(1)),
    nodeVersion: process.version,
    disk,
    network,
    sampledAt: new Date().toISOString(),
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  };
}
