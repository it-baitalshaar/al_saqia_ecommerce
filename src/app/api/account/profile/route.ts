/**
 * Profile API route.
 * PUT: update profile (name/email) or change password.
 */

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { compare, hash } from "bcryptjs";

import { authOptions, BCRYPT_ROUNDS } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { profileUpdateSchema, passwordChangeSchema } from "@/validators/account";

export async function PUT(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { type, ...data } = body as { type: string; [key: string]: unknown };

  if (type === "profile") {
    const parsed = profileUpdateSchema.safeParse(data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const normalizedEmail = parsed.data.email.toLowerCase();

    // Check for duplicate email (not own)
    if (normalizedEmail !== session.user.email?.toLowerCase()) {
      const existing = await prisma.user.findUnique({
        where: { email: normalizedEmail },
        select: { id: true },
      });
      if (existing) {
        return NextResponse.json(
          { error: "Email already in use" },
          { status: 409 },
        );
      }
    }

    await prisma.user.update({
      where: { id: session.user.id },
      data: { name: parsed.data.name, email: normalizedEmail },
    });

    return NextResponse.json({ success: true });
  }

  if (type === "password") {
    const parsed = passwordChangeSchema.safeParse(data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { hashedPassword: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const isValid = await compare(parsed.data.currentPassword, user.hashedPassword);
    if (!isValid) {
      return NextResponse.json(
        { error: "Current password is incorrect" },
        { status: 400 },
      );
    }

    const hashedPassword = await hash(parsed.data.newPassword, BCRYPT_ROUNDS);
    await prisma.user.update({
      where: { id: session.user.id },
      data: { hashedPassword },
    });

    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ error: "Invalid request type" }, { status: 400 });
}
