import { NextResponse } from "next/server";
import db from "@/lib/db";

export async function GET() {
  try {
    const packages = db
      .prepare("SELECT * FROM Service WHERE type = 'package' AND isActive = 1 ORDER BY price ASC")
      .all();

    const singles = db
      .prepare("SELECT * FROM Service WHERE type = 'single' AND isActive = 1 ORDER BY price ASC")
      .all();

    return NextResponse.json({ packages, singles });
  } catch (error) {
    console.error("获取服务列表失败:", error);
    return NextResponse.json(
      { error: "获取服务列表失败" },
      { status: 500 }
    );
  }
}
