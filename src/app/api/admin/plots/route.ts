import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || "";

    let whereClause = "";
    const params: any[] = [];
    if (status) {
      whereClause = "WHERE p.status = ?";
      params.push(status);
    }

    const plots = db.prepare(`
      SELECT p.*, 
        pet.name as petName,
        c.name as customerName,
        c.phone as customerPhone,
        o.orderNo
      FROM Plot p
      LEFT JOIN Pet pet ON p.petId = pet.id
      LEFT JOIN "Order" o ON p.orderId = o.id
      LEFT JOIN Customer c ON o.customerId = c.id
      ${whereClause}
      ORDER BY p.code ASC
    `).all(...params);

    return NextResponse.json(plots);
  } catch (error) {
    console.error("获取墓位列表失败:", error);
    return NextResponse.json(
      { error: "获取失败" },
      { status: 500 }
    );
  }
}
