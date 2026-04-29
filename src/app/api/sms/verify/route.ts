import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { phone, code } = body;

    // 验证必填项
    if (!phone || !code) {
      return NextResponse.json(
        { error: "手机号和验证码不能为空" },
        { status: 400 }
      );
    }

    // 查找验证码
    const smsCode = db
      .prepare(
        `SELECT * FROM SmsCode 
         WHERE phone = ? AND code = ? AND used = false AND expiresAt > datetime('now')
         ORDER BY createdAt DESC LIMIT 1`
      )
      .get(phone, code) as {
        id: number;
        phone: string;
        code: string;
        expiresAt: string;
      } | undefined;

    if (!smsCode) {
      return NextResponse.json(
        { error: "验证码错误或已过期" },
        { status: 400 }
      );
    }

    // 标记验证码为已使用
    db.prepare("UPDATE SmsCode SET used = true WHERE id = ?").run(smsCode.id);

    return NextResponse.json({
      message: "验证成功",
      valid: true,
    });
  } catch (error) {
    console.error("验证码校验失败:", error);
    return NextResponse.json(
      { error: "验证失败，请稍后重试" },
      { status: 500 }
    );
  }
}
