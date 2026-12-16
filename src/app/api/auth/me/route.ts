import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const session: any = await getServerSession(authOptions as any);
  return NextResponse.json({ user: session?.user ?? null });
}
