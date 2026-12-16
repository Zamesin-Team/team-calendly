import { NextResponse, connection } from "next/server";

// Liveness/readiness для k3s. Google не трогаем: недоступность таблицы
// не повод перезапускать под.
export async function GET() {
  await connection();
  return NextResponse.json({ status: "ok" }, { headers: { "Cache-Control": "no-store" } });
}
