import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const type = searchParams.get("type");
  const client = searchParams.get("client");

  const where: Record<string, unknown> = {};
  if (status) where.status = status;
  if (type) where.discrepancyType = type;
  if (client) where.clientName = { contains: client, mode: "insensitive" };

  const discrepancies = await prisma.discrepancy.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: { owner: { select: { id: true, name: true } } },
  });

  return NextResponse.json(discrepancies);
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  const expectedCost = parseFloat(body.expectedCost);
  const actualCost = parseFloat(body.actualCost);
  const variance = Math.abs(actualCost - expectedCost);

  const discrepancy = await prisma.discrepancy.create({
    data: {
      orderId: body.orderId || null,
      clientName: body.clientName,
      supplierName: body.supplierName || null,
      discrepancyType: body.discrepancyType,
      expectedCost,
      actualCost,
      variance,
      status: body.status || "open",
      ownerId: body.ownerId || null,
      rootCause: body.rootCause || null,
      recoveryAction: body.recoveryAction || null,
    },
  });

  return NextResponse.json(discrepancy, { status: 201 });
}
