import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const category = searchParams.get("category");
  const severity = searchParams.get("severity");
  const client = searchParams.get("client");

  const where: Record<string, unknown> = {};
  if (status) where.status = status;
  if (category) where.category = category;
  if (severity) where.severity = severity;
  if (client) where.clientName = { contains: client, mode: "insensitive" };

  const anomalies = await prisma.anomaly.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: { assignedTo: { select: { id: true, name: true } } },
  });

  return NextResponse.json(anomalies);
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  const anomaly = await prisma.anomaly.create({
    data: {
      orderId: body.orderId || null,
      clientName: body.clientName,
      sku: body.sku || null,
      supplierName: body.supplierName || null,
      category: body.category,
      subcategory: body.subcategory || null,
      severity: body.severity,
      description: body.description,
      rootCause: body.rootCause || null,
      status: body.status || "open",
      assignedToId: body.assignedToId || null,
      correctiveAction: body.correctiveAction || null,
      preventiveAction: body.preventiveAction || null,
    },
  });

  return NextResponse.json(anomaly, { status: 201 });
}
