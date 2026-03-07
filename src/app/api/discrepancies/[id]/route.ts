import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const discrepancy = await prisma.discrepancy.findUnique({
    where: { id },
    include: {
      owner: { select: { id: true, name: true, email: true } },
      notes: {
        orderBy: { createdAt: "desc" },
        include: { author: { select: { id: true, name: true } } },
      },
    },
  });

  if (!discrepancy) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(discrepancy);
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();

  const data: Record<string, unknown> = {};
  const allowedFields = [
    "orderId",
    "clientName",
    "supplierName",
    "discrepancyType",
    "expectedCost",
    "actualCost",
    "status",
    "ownerId",
    "rootCause",
    "recoveryAction",
  ];

  for (const field of allowedFields) {
    if (body[field] !== undefined) {
      data[field] = body[field];
    }
  }

  if (data.expectedCost !== undefined || data.actualCost !== undefined) {
    const current = await prisma.discrepancy.findUnique({ where: { id } });
    const expected = (data.expectedCost as number) ?? current?.expectedCost ?? 0;
    const actual = (data.actualCost as number) ?? current?.actualCost ?? 0;
    data.variance = Math.abs(actual - expected);
  }

  if (
    (body.status === "recovered" || body.status === "closed") &&
    !body.resolvedAt
  ) {
    data.resolvedAt = new Date();
  }

  const discrepancy = await prisma.discrepancy.update({
    where: { id },
    data,
    include: { owner: { select: { id: true, name: true } } },
  });

  return NextResponse.json(discrepancy);
}
