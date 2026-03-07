import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding database...");

  await prisma.anomalyNote.deleteMany();
  await prisma.discrepancyNote.deleteMany();
  await prisma.anomaly.deleteMany();
  await prisma.discrepancy.deleteMany();
  await prisma.user.deleteMany();

  const users = await Promise.all([
    prisma.user.create({
      data: {
        name: "Wei Zhang",
        email: "wei.zhang@aemfulfill.com",
        role: "ops_manager",
      },
    }),
    prisma.user.create({
      data: {
        name: "Li Chen",
        email: "li.chen@aemfulfill.com",
        role: "finance",
      },
    }),
    prisma.user.create({
      data: {
        name: "Sarah Miller",
        email: "sarah.miller@aemfulfill.com",
        role: "operator",
      },
    }),
    prisma.user.create({
      data: {
        name: "James Wang",
        email: "james.wang@aemfulfill.com",
        role: "operator",
      },
    }),
    prisma.user.create({
      data: {
        name: "Emily Liu",
        email: "emily.liu@aemfulfill.com",
        role: "admin",
      },
    }),
  ]);

  const [wei, li, sarah, james, emily] = users;

  const daysAgo = (n: number) => new Date(Date.now() - n * 86400000);

  const anomalies = await Promise.all([
    prisma.anomaly.create({
      data: {
        orderId: "ORD-20260301-4821",
        clientName: "FashionNova EU",
        sku: "FN-BLK-DRESS-M",
        supplierName: "Guangzhou Silk Trading Co.",
        category: "order anomaly",
        subcategory: "wrong item shipped",
        severity: "high",
        description:
          "Customer received size L instead of size M black dress. Order label was correct but pick was wrong.",
        rootCause:
          "Picker grabbed wrong bin. Bin labels for M and L are adjacent and poorly differentiated.",
        status: "investigating",
        assignedToId: sarah.id,
        correctiveAction: "Reshipping correct item via express. Return label sent to customer.",
        createdAt: daysAgo(2),
      },
    }),
    prisma.anomaly.create({
      data: {
        orderId: "ORD-20260228-3190",
        clientName: "Zara Dropship UK",
        supplierName: "Shenzhen Textile Hub",
        category: "shipping anomaly",
        subcategory: "delayed shipment",
        severity: "critical",
        description:
          "Batch of 45 orders stuck at customs for 6 days. No tracking update since Feb 28.",
        status: "open",
        assignedToId: wei.id,
        createdAt: daysAgo(6),
      },
    }),
    prisma.anomaly.create({
      data: {
        orderId: "ORD-20260305-5923",
        clientName: "SHEIN Partner Store",
        sku: "SP-WHT-TOP-S",
        supplierName: "Yiwu Fashion Factory",
        category: "supplier anomaly",
        subcategory: "quality defect",
        severity: "medium",
        description:
          "5 units out of 50 received with visible stitching defects on the collar area.",
        rootCause: "Supplier changed thread supplier without notifying us.",
        status: "resolved",
        assignedToId: james.id,
        correctiveAction: "Rejected defective units. Supplier replacing at no cost.",
        preventiveAction: "Added material change notification requirement to supplier contract.",
        resolvedAt: daysAgo(1),
        createdAt: daysAgo(3),
      },
    }),
    prisma.anomaly.create({
      data: {
        clientName: "Nordstrom Marketplace",
        category: "inventory anomaly",
        subcategory: "stock count mismatch",
        severity: "high",
        description:
          "Physical count shows 230 units of SKU NM-JKT-BLU-L but system shows 285. Variance of 55 units.",
        status: "investigating",
        assignedToId: wei.id,
        createdAt: daysAgo(1),
      },
    }),
    prisma.anomaly.create({
      data: {
        orderId: "ORD-20260303-4455",
        clientName: "ASOS Partner",
        supplierName: "Dongguan Leather Works",
        category: "finance anomaly",
        subcategory: "invoice mismatch",
        severity: "medium",
        description:
          "Supplier invoice shows $12.50/unit but agreed price was $11.80/unit for leather belt batch.",
        rootCause: "Supplier applied old price list instead of updated contract rates.",
        status: "open",
        assignedToId: li.id,
        createdAt: daysAgo(4),
      },
    }),
    prisma.anomaly.create({
      data: {
        orderId: "ORD-20260306-6100",
        clientName: "Boohoo EU",
        category: "communication anomaly",
        subcategory: "client request missed",
        severity: "low",
        description:
          "Client requested gift wrapping for 12 orders but message was not forwarded to warehouse team.",
        status: "resolved",
        assignedToId: sarah.id,
        correctiveAction: "Recalled orders and added gift wrapping before shipment.",
        preventiveAction: "Created dedicated channel for special client requests.",
        resolvedAt: daysAgo(0),
        createdAt: daysAgo(1),
      },
    }),
    prisma.anomaly.create({
      data: {
        orderId: "ORD-20260225-2800",
        clientName: "PrettyLittleThing",
        sku: "PLT-RED-SKT-XS",
        supplierName: "Hangzhou Knit Co.",
        category: "shipping anomaly",
        subcategory: "lost package",
        severity: "critical",
        description:
          "Package containing 8 units confirmed delivered but customer says nothing received. Carrier investigation opened.",
        status: "open",
        createdAt: daysAgo(10),
      },
    }),
    prisma.anomaly.create({
      data: {
        clientName: "Revolve Wholesale",
        category: "supplier anomaly",
        subcategory: "late delivery",
        severity: "high",
        description:
          "Supplier missed delivery deadline by 5 days for 200-unit denim order. Production delay cited.",
        status: "closed",
        assignedToId: james.id,
        rootCause: "Supplier took on too many orders during peak season.",
        correctiveAction: "Sourced 120 units from backup supplier to fulfill urgent orders.",
        preventiveAction: "Established dual-sourcing policy for high-demand SKUs.",
        resolvedAt: daysAgo(3),
        createdAt: daysAgo(12),
      },
    }),
    prisma.anomaly.create({
      data: {
        orderId: "ORD-20260307-6500",
        clientName: "Missguided EU",
        sku: "MG-GRN-COAT-M",
        category: "order anomaly",
        subcategory: "duplicate order",
        severity: "low",
        description:
          "Same order placed twice in DSFulfill due to API sync issue. Second order cancelled before shipment.",
        status: "resolved",
        assignedToId: emily.id,
        correctiveAction: "Cancelled duplicate. Verified no double charge to client.",
        resolvedAt: daysAgo(0),
        createdAt: daysAgo(0),
      },
    }),
    prisma.anomaly.create({
      data: {
        orderId: "ORD-20260304-5100",
        clientName: "H&M Marketplace",
        supplierName: "Ningbo Garment Co.",
        category: "inventory anomaly",
        subcategory: "damaged goods",
        severity: "medium",
        description:
          "12 units of winter coats found with water damage in warehouse zone C. Likely roof leak during rain.",
        status: "investigating",
        assignedToId: wei.id,
        createdAt: daysAgo(3),
      },
    }),
  ]);

  const discrepancies = await Promise.all([
    prisma.discrepancy.create({
      data: {
        orderId: "ORD-20260301-4821",
        clientName: "FashionNova EU",
        supplierName: "Guangzhou Silk Trading Co.",
        discrepancyType: "supplier overcharge",
        expectedCost: 8.5,
        actualCost: 11.2,
        variance: 2.7,
        status: "open",
        ownerId: li.id,
        rootCause: "Supplier added express handling fee without approval.",
        createdAt: daysAgo(2),
      },
    }),
    prisma.discrepancy.create({
      data: {
        orderId: "ORD-20260228-3190",
        clientName: "Zara Dropship UK",
        supplierName: "Shenzhen Textile Hub",
        discrepancyType: "shipping cost mismatch",
        expectedCost: 340.0,
        actualCost: 485.0,
        variance: 145.0,
        status: "under review",
        ownerId: wei.id,
        rootCause: "Carrier applied volumetric weight instead of actual weight for 45-order batch.",
        createdAt: daysAgo(5),
      },
    }),
    prisma.discrepancy.create({
      data: {
        orderId: "ORD-20260303-4455",
        clientName: "ASOS Partner",
        supplierName: "Dongguan Leather Works",
        discrepancyType: "supplier overcharge",
        expectedCost: 590.0,
        actualCost: 625.0,
        variance: 35.0,
        status: "open",
        ownerId: li.id,
        rootCause: "Old price list applied for 50-unit leather belt order.",
        createdAt: daysAgo(4),
      },
    }),
    prisma.discrepancy.create({
      data: {
        orderId: "ORD-20260220-1800",
        clientName: "Boohoo EU",
        discrepancyType: "packaging cost mismatch",
        expectedCost: 0.45,
        actualCost: 0.85,
        variance: 0.4,
        status: "recovered",
        ownerId: li.id,
        rootCause: "Custom branded boxes were charged at premium rate instead of standard.",
        recoveryAction: "Supplier issued credit note for difference across 500 units ($200 total).",
        resolvedAt: daysAgo(1),
        createdAt: daysAgo(8),
      },
    }),
    prisma.discrepancy.create({
      data: {
        clientName: "Nordstrom Marketplace",
        discrepancyType: "ERP cost error",
        expectedCost: 15.0,
        actualCost: 22.5,
        variance: 7.5,
        status: "open",
        ownerId: emily.id,
        rootCause: "DSFulfill pulled wrong cost entry for SKU NM-JKT-BLU-L after recent price update.",
        createdAt: daysAgo(1),
      },
    }),
    prisma.discrepancy.create({
      data: {
        orderId: "ORD-20260215-1200",
        clientName: "PrettyLittleThing",
        discrepancyType: "duplicate charge",
        expectedCost: 125.0,
        actualCost: 250.0,
        variance: 125.0,
        status: "recovered",
        ownerId: li.id,
        rootCause: "Same shipping invoice processed twice in accounting system.",
        recoveryAction: "Carrier confirmed refund. Credit applied to account.",
        resolvedAt: daysAgo(5),
        createdAt: daysAgo(15),
      },
    }),
    prisma.discrepancy.create({
      data: {
        orderId: "ORD-20260225-2800",
        clientName: "PrettyLittleThing",
        discrepancyType: "missing cost record",
        expectedCost: 0,
        actualCost: 45.0,
        variance: 45.0,
        status: "under review",
        ownerId: wei.id,
        rootCause: "Return shipping cost for lost package investigation not captured in system.",
        createdAt: daysAgo(8),
      },
    }),
    prisma.discrepancy.create({
      data: {
        orderId: "ORD-20260306-6100",
        clientName: "Boohoo EU",
        discrepancyType: "billing error",
        expectedCost: 180.0,
        actualCost: 156.0,
        variance: 24.0,
        status: "open",
        rootCause: "Client was under-billed. Gift wrapping service fee not included in invoice.",
        createdAt: daysAgo(1),
      },
    }),
    prisma.discrepancy.create({
      data: {
        orderId: "ORD-20260222-2100",
        clientName: "H&M Marketplace",
        supplierName: "Ningbo Garment Co.",
        discrepancyType: "supplier overcharge",
        expectedCost: 2400.0,
        actualCost: 2640.0,
        variance: 240.0,
        status: "written off",
        ownerId: li.id,
        rootCause: "CNY price increase not reflected in contract. Supplier retroactively applied new rates.",
        resolvedAt: daysAgo(2),
        createdAt: daysAgo(13),
      },
    }),
    prisma.discrepancy.create({
      data: {
        orderId: "ORD-20260304-5100",
        clientName: "Revolve Wholesale",
        supplierName: "Hangzhou Knit Co.",
        discrepancyType: "shipping cost mismatch",
        expectedCost: 890.0,
        actualCost: 1120.0,
        variance: 230.0,
        status: "under review",
        ownerId: wei.id,
        rootCause: "Emergency air freight used instead of standard shipping to meet deadline.",
        createdAt: daysAgo(3),
      },
    }),
  ]);

  await Promise.all([
    prisma.anomalyNote.create({
      data: {
        anomalyId: anomalies[0].id,
        authorId: sarah.id,
        content: "Contacted customer and confirmed wrong size received. Initiating return process.",
        createdAt: daysAgo(1),
      },
    }),
    prisma.anomalyNote.create({
      data: {
        anomalyId: anomalies[0].id,
        authorId: wei.id,
        content: "Reviewed warehouse pick logs. Bin B-12 (size M) and B-13 (size L) labels need to be replaced with color-coded versions.",
        createdAt: daysAgo(0),
      },
    }),
    prisma.anomalyNote.create({
      data: {
        anomalyId: anomalies[1].id,
        authorId: wei.id,
        content: "Contacted freight forwarder. They say customs is requesting additional documentation for textile imports. Working on it.",
        createdAt: daysAgo(4),
      },
    }),
    prisma.anomalyNote.create({
      data: {
        anomalyId: anomalies[3].id,
        authorId: wei.id,
        content: "Starting full inventory audit of Zone A. Will cross-reference with DSFulfill stock levels.",
        createdAt: daysAgo(0),
      },
    }),
    prisma.discrepancyNote.create({
      data: {
        discrepancyId: discrepancies[1].id,
        authorId: wei.id,
        content: "Requested volumetric vs actual weight breakdown from carrier. Waiting for response.",
        createdAt: daysAgo(3),
      },
    }),
    prisma.discrepancyNote.create({
      data: {
        discrepancyId: discrepancies[1].id,
        authorId: li.id,
        content: "Carrier confirmed they will revert to actual weight billing for this account going forward.",
        createdAt: daysAgo(1),
      },
    }),
    prisma.discrepancyNote.create({
      data: {
        discrepancyId: discrepancies[4].id,
        authorId: emily.id,
        content: "Identified the root cause in DSFulfill. Cost lookup table had stale cache. Cleared and verified.",
        createdAt: daysAgo(0),
      },
    }),
  ]);

  console.log(`Seeded: ${users.length} users, ${anomalies.length} anomalies, ${discrepancies.length} discrepancies`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
