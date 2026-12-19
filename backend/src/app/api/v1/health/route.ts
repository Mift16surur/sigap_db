import { NextResponse } from "next/server";
import prisma from "@/core/database/prisma";

export const dynamic = "force-dynamic";
export const revalidate = 0;

/**
 * Lightweight health check & Supabase keep-alive endpoint.
 * Runs a minimal `SELECT 1` query without returning any patient or application data.
 */
async function checkDatabase(): Promise<boolean> {
  if (!process.env.DATABASE_URL) {
    return false;
  }
  await prisma.$queryRawUnsafe("SELECT 1");
  return true;
}

export async function GET() {
  try {
    const dbConfigured = await checkDatabase();
    return NextResponse.json(
      {
        ok: true,
        status: "healthy",
        database: dbConfigured ? "connected" : "not_configured",
        timestamp: new Date().toISOString(),
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      }
    );
  } catch {
    return NextResponse.json(
      {
        ok: false,
        status: "unhealthy",
        database: "disconnected",
        timestamp: new Date().toISOString(),
      },
      {
        status: 503,
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      }
    );
  }
}

export async function HEAD() {
  try {
    await checkDatabase();
    return new NextResponse(null, {
      status: 200,
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    });
  } catch {
    return new NextResponse(null, {
      status: 503,
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    });
  }
}
