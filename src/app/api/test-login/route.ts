import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();
    console.log("Intento login:", email, "password?", !!password);

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.passwordHash) {
      return NextResponse.json({ error: "Usuario no encontrado o sin contraseña", email }, { status: 404 });
    }
    console.log("Usuario encontrado:", user.email, "role:", user.role, "tiene passwordHash:", !!user.passwordHash);

    const ok = await bcrypt.compare(password, user.passwordHash);
    console.log("bcrypt.compare resultado:", ok);

    if (!ok) {
      return NextResponse.json({ error: "Contraseña incorrecta", email }, { status: 401 });
    }

    return NextResponse.json({ ok: true, user: { id: user.id, email: user.email, role: user.role } });
  } catch (err: any) {
    console.error("Error en test-login:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
