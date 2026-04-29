import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const search = searchParams.get("search") || "";

    const offset = (page - 1) * limit;

    let whereClause = "";
    const params: any[] = [];
    if (search) {
      whereClause = "WHERE c.name LIKE ? OR c.phone LIKE ?";
      params.push(`%${search}%`, `%${search}%`);
    }

    const customers = db.prepare(`
      SELECT c.*, 
        (SELECT COUNT(*) FROM "Order" WHERE customerId = c.id) as orderCount,
        (SELECT COALESCE(SUM(totalAmount), 0) FROM "Order" WHERE customerId = c.id AND status IN ('paid', 'completed')) as totalSpent
      FROM "Customer" c
      ${whereClause}
      ORDER BY c.createdAt DESC
      LIMIT ? OFFSET ?
    `).all(...params, limit, offset);

    const totalResult = db.prepare(`
      SELECT COUNT(*) as count FROM "Customer" c ${whereClause}
    `).get(...params) as { count: number };

    return NextResponse.json({
      customers,
      total: totalResult.count,
      page,
      limit,
    });
  } catch (error) {
    console.error("获取客户列表失败:", error);
    return NextResponse.json(
      { error: "获取失败" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, phone, email, address } = body;

    if (!name || !phone) {
      return NextResponse.json(
        { error: "姓名和手机号不能为空" },
        { status: 400 }
      );
    }

    const result = db.prepare(`
      INSERT INTO Customer (name, phone, email, address, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, datetime('now'), datetime('now'))
    `).run(name, phone, email || null, address || null);

    const customer = db.prepare("SELECT * FROM Customer WHERE id = ?").get(result.lastInsertRowid);

    return NextResponse.json(customer, { status: 201 });
  } catch (error) {
    console.error("创建客户失败:", error);
    return NextResponse.json(
      { error: "创建失败" },
      { status: 500 }
    );
  }
}
