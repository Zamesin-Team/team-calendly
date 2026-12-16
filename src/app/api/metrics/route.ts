import { connection } from "next/server";

// Минимальный Prometheus-эндпоинт без зависимостей: ServiceMonitor чарта
// скрейпит его, и алерт «сервис лёг» (`up == 0`) работает.
export async function GET() {
  await connection();
  const mem = process.memoryUsage();
  const lines = [
    "# HELP process_uptime_seconds Process uptime in seconds.",
    "# TYPE process_uptime_seconds gauge",
    `process_uptime_seconds ${process.uptime()}`,
    "# HELP process_resident_memory_bytes Resident memory size in bytes.",
    "# TYPE process_resident_memory_bytes gauge",
    `process_resident_memory_bytes ${mem.rss}`,
    "# HELP nodejs_heap_size_used_bytes Process heap size used in bytes.",
    "# TYPE nodejs_heap_size_used_bytes gauge",
    `nodejs_heap_size_used_bytes ${mem.heapUsed}`,
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; version=0.0.4; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
