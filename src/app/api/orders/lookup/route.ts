import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const phone = searchParams.get("phone");

    if (!phone) {
      return NextResponse.json(
        { error: "请提供手机号码" },
        { status: 400 }
      );
    }

    const customer = db.prepare('SELECT * FROM "Customer" WHERE phone = ?').get(phone) as any;

    if (!customer) {
      return NextResponse.json([]);
    }

    const orders = db.prepare(`
      SELECT o.*, c.name as customerName, c.phone as customerPhone
      FROM "Order" o
      LEFT JOIN "Customer" c ON o.customerId = c.id
      WHERE o.customerId = ?
      ORDER BY o.createdAt DESC
    `).all(customer.id);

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

    return NextResponse.json(formattedOrders);
  } catch (error) {
    console.error("查询订单失败:", error);
    return NextResponse.json(
      { error: "查询失败" },
      { status: 500 }
    );
  }
}
