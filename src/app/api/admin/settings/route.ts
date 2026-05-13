/**
 * Admin store settings API.
 * GET: all settings as structured object.
 * PUT: bulk update settings (upsert each key-value pair).
 */

import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

export async function GET() {
  const settings = await prisma.storeSettings.findMany();
  const result: Record<string, string> = {};
  for (const s of settings) {
    result[s.key] = s.value;
  }
  return NextResponse.json(result);
}

export async function PUT(request: Request) {
  const body = await request.json();

  const entries = Object.entries(body as Record<string, string>);

  for (const [key, value] of entries) {
    await prisma.storeSettings.upsert({
      where: { key },
      update: { value: String(value) },
      create: { key, value: String(value) },
    });
  }

  return NextResponse.json({ success: true });
}
