import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";

export async function GET() {
  try {
    const services = db.prepare(`
      SELECT * FROM Service ORDER BY type, price ASC
    `).all();

    return NextResponse.json(services);
  } catch (error) {
    console.error("获取服务列表失败:", error);
    return NextResponse.json(
      { error: "获取失败" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, type, price, description, isActive = true } = body;

    if (!name || !type || !price) {
      return NextResponse.json(
        { error: "缺少必填字段" },
        { status: 400 }
      );
    }

    const result = db.prepare(`
      INSERT INTO Service (name, type, price, description, isActive)
      VALUES (?, ?, ?, ?, ?)
    `).run(name, type, price, description || "", isActive ? 1 : 0);

    const service = db.prepare("SELECT * FROM Service WHERE id = ?").get(result.lastInsertRowid);

    return NextResponse.json(service, { status: 201 });
  } catch (error) {
    console.error("创建服务失败:", error);
    return NextResponse.json(
      { error: "创建失败" },
      { status: 500 }
    );
  }
}
