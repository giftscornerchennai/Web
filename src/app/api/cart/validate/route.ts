import { NextResponse } from "next/server";
import { z } from "zod";
import { validateCartLines } from "@/services/cart-validation.service";

const lineSchema = z.object({
  lineKey: z.string().min(1).max(200),
  productId: z.string().uuid(),
  quantity: z.number().int().min(0).max(1_000_000),
  customisationNotes: z.string().max(4000),
});

const bodySchema = z.object({
  lines: z.array(lineSchema).max(50),
});

export async function POST(request: Request) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid cart payload" }, { status: 400 });
  }

  const result = await validateCartLines(parsed.data.lines);
  return NextResponse.json(result);
}