import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");

    let whereClause = "";
    const params: any[] = [];
    if (status) {
      whereClause = "WHERE o.status = ?";
      params.push(status);
    }

    const offset = (page - 1) * limit;

    const orders = db.prepare(`
      SELECT o.*, c.name as customerName, c.phone as customerPhone
      FROM "Order" o
      LEFT JOIN "Customer" c ON o.customerId = c.id
      ${whereClause}
      ORDER BY o.createdAt DESC
      LIMIT ? OFFSET ?
    `).all(...params, limit, offset);

    const totalResult = db.prepare(`
      SELECT COUNT(*) as count FROM "Order" o ${whereClause}
    `).get(...params) as { count: number };

    const formattedOrders = (orders as any[]).map((order) => {
      const items = db.prepare(`
        SELECT oi.*, s.name as serviceName, s.price as servicePrice
        FROM "OrderItem" oi
        LEFT JOIN "Service" s ON oi.serviceId = s.id
        WHERE oi.orderId = ?
      `).all(order.id);

      return {
        ...order,
        items,
      };
    });

    return NextResponse.json({
      orders: formattedOrders,
      total: totalResult.count,
      page,
      limit,
    });
  } catch (error) {
    console.error("获取订单失败:", error);
    return NextResponse.json(
      { error: "获取失败" },
      { status: 500 }
    );
  }
}
