import { NextResponse, connection } from "next/server";
import { runtimeEnv } from "@/lib/runtime-env";
import type { PublicConfig } from "@/lib/public-config";

// Значения не секретные: раньше они и так лежали в браузерном бандле.
export async function GET() {
  await connection();
  const config: PublicConfig = {
    zoomLink: runtimeEnv("NEXT_PUBLIC_ZOOM_LINK"),
    emailjs: {
      serviceId: runtimeEnv("NEXT_PUBLIC_EMAILJS_SERVICE_ID"),
      publicKey: runtimeEnv("NEXT_PUBLIC_EMAILJS_PUBLIC_KEY"),
      candidateTemplateId: runtimeEnv("NEXT_PUBLIC_EMAILJS_CANDIDATE_TEMPLATE_ID"),
      interviewerTemplateId: runtimeEnv("NEXT_PUBLIC_EMAILJS_INTERVIEWER_TEMPLATE_ID"),
    },
  };
  return NextResponse.json(config, { headers: { "Cache-Control": "no-store" } });
}
