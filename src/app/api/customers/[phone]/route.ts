import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ phone: string }> }
) {
  try {
    const { phone } = await params;

    const customer = db.prepare('SELECT * FROM "Customer" WHERE phone = ?').get(phone) as any;

    if (!customer) {
      return NextResponse.json(null);
    }

    const pets = db.prepare('SELECT * FROM "Pet" WHERE customerId = ?').all(customer.id);

    const orders = db.prepare(`
      SELECT o.*, 
        (SELECT COUNT(*) FROM "OrderItem" WHERE orderId = o.id) as itemCount
      FROM "Order" o
      WHERE o.customerId = ?
      ORDER BY o.createdAt DESC
      LIMIT 5
    `).all(customer.id);

    return NextResponse.json({
      ...customer,
      pets,
      recentOrders: orders,
    });
  } catch (error) {
    console.error("获取客户失败:", error);
    return NextResponse.json(
      { error: "获取失败" },
      { status: 500 }
    );
  }
}
