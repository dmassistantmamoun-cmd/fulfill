import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const anomaly = await prisma.anomaly.findUnique({
    where: { id },
    include: {
      assignedTo: { select: { id: true, name: true, email: true } },
      notes: {
        orderBy: { createdAt: "desc" },
        include: { author: { select: { id: true, name: true } } },
      },
    },
  });

  if (!anomaly) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(anomaly);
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
    "sku",
    "supplierName",
    "category",
    "subcategory",
    "severity",
    "description",
    "rootCause",
    "status",
    "assignedToId",
    "correctiveAction",
    "preventiveAction",
  ];

  for (const field of allowedFields) {
    if (body[field] !== undefined) {
      data[field] = body[field];
    }
  }

  if (body.status === "resolved" && !body.resolvedAt) {
    data.resolvedAt = new Date();
  }

  const anomaly = await prisma.anomaly.update({
    where: { id },
    data,
    include: {
      assignedTo: { select: { id: true, name: true } },
    },
  });

  return NextResponse.json(anomaly);
}
