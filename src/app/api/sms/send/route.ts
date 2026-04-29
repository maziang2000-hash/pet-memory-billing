import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { generateCode, sendSmsCode } from "@/lib/sms";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { phone, type = "order" } = body;

    // 验证手机号格式
    if (!phone || !/^1[3-9]\d{9}$/.test(phone)) {
      return NextResponse.json(
        { error: "请输入正确的手机号" },
        { status: 400 }
      );
    }

    // 生成验证码
    const code = generateCode();

    // 验证码有效期 5 分钟
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    // 将之前该手机号未使用的验证码标记为已使用
    db.prepare(
      "UPDATE SmsCode SET used = true WHERE phone = ? AND used = false"
    ).run(phone);

    // 保存新验证码
    db.prepare(
      "INSERT INTO SmsCode (phone, code, type, used, expiresAt, createdAt) VALUES (?, ?, ?, false, ?, datetime('now'))"
    ).run(phone, code, type, expiresAt.toISOString());

    // 发送短信
    const result = await sendSmsCode(phone, code, type);

    if (result.success) {
      return NextResponse.json({
        message: "验证码已发送",
        expiresIn: 300, // 5分钟
      });
    } else {
      return NextResponse.json({ error: result.message }, { status: 500 });
    }
  } catch (error) {
    console.error("发送验证码失败:", error);
    return NextResponse.json(
      { error: "发送验证码失败，请稍后重试" },
      { status: 500 }
    );
  }
}
