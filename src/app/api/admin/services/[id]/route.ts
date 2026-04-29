import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const service = db.prepare("SELECT * FROM Service WHERE id = ?").get(id);

    if (!service) {
      return NextResponse.json(
        { error: "服务不存在" },
        { status: 404 }
      );
    }

    return NextResponse.json(service);
  } catch (error) {
    console.error("获取服务失败:", error);
    return NextResponse.json(
      { error: "获取失败" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, type, price, description, isActive } = body;

    db.prepare(`
      UPDATE Service
      SET name = COALESCE(?, name),
          type = COALESCE(?, type),
          price = COALESCE(?, price),
          description = COALESCE(?, description),
          isActive = COALESCE(?, isActive)
      WHERE id = ?
    `).run(
      name || null,
      type || null,
      price || null,
      description || null,
      isActive !== undefined ? (isActive ? 1 : 0) : null,
      id
    );

    const service = db.prepare("SELECT * FROM Service WHERE id = ?").get(id);

    return NextResponse.json(service);
  } catch (error) {
    console.error("更新服务失败:", error);
    return NextResponse.json(
      { error: "更新失败" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    db.prepare("DELETE FROM Service WHERE id = ?").run(id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("删除服务失败:", error);
    return NextResponse.json(
      { error: "删除失败" },
      { status: 500 }
    );
  }
}
