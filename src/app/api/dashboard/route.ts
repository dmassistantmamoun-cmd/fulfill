import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const [
    openAnomalies,
    resolvedThisWeek,
    openDiscrepancies,
    varianceResult,
    recentAnomalies,
    recentDiscrepancies,
    anomalyStatusDist,
    discrepancyStatusDist,
  ] = await Promise.all([
    prisma.anomaly.count({ where: { status: { in: ["open", "investigating"] } } }),
    prisma.anomaly.count({
      where: { status: "resolved", resolvedAt: { gte: weekAgo } },
    }),
    prisma.discrepancy.count({
      where: { status: { in: ["open", "under review"] } },
    }),
    prisma.discrepancy.aggregate({
      _sum: { variance: true },
      where: { status: { in: ["open", "under review"] } },
    }),
    prisma.anomaly.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { assignedTo: { select: { name: true } } },
    }),
    prisma.discrepancy.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { owner: { select: { name: true } } },
    }),
    prisma.anomaly.groupBy({ by: ["status"], _count: true }),
    prisma.discrepancy.groupBy({ by: ["status"], _count: true }),
  ]);

  return NextResponse.json({
    openAnomalies,
    resolvedThisWeek,
    openDiscrepancies,
    totalVariance: varianceResult._sum.variance || 0,
    recentAnomalies,
    recentDiscrepancies,
    anomalyStatusDistribution: anomalyStatusDist.map((s) => ({
      status: s.status,
      count: s._count,
    })),
    discrepancyStatusDistribution: discrepancyStatusDist.map((s) => ({
      status: s.status,
      count: s._count,
    })),
  });
}
