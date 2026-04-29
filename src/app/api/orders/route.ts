import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";

function generateOrderNo() {
  const date = new Date();
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, "");
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `PM${dateStr}${random}`;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { customer, items, source = "online", remark = "", verifyCode } = body;

    // 验证必填字段
    if (!customer?.customerName || !customer?.customerPhone) {
      return NextResponse.json(
        { error: "客户姓名和手机号不能为空" },
        { status: 400 }
      );
    }

    if (!items || items.length === 0) {
      return NextResponse.json(
        { error: "请至少选择一个服务项目" },
        { status: 400 }
      );
    }

    // 验证码校验（仅线上订单需要）
    if (source === "online") {
      if (!verifyCode) {
        return NextResponse.json(
          { error: "请输入验证码" },
          { status: 400 }
        );
      }

      const smsCode = db
        .prepare(
          `SELECT * FROM SmsCode 
           WHERE phone = ? AND code = ? AND used = false AND expiresAt > datetime('now')
           ORDER BY createdAt DESC LIMIT 1`
        )
        .get(customer.customerPhone, verifyCode);

      if (!smsCode) {
        return NextResponse.json(
          { error: "验证码错误或已过期" },
          { status: 400 }
        );
      }
    }

    // 计算总价
    const totalAmount = items.reduce(
      (sum: number, item: { price: number; quantity: number }) =>
        sum + item.price * item.quantity,
      0
    );

    // 开启事务
    const createOrder = db.transaction(() => {
      // 创建或查找客户
      let customerRow = db
        .prepare("SELECT * FROM Customer WHERE phone = ?")
        .get(customer.customerPhone) as {
          id: number;
          name: string;
          phone: string;
        } | undefined;

      if (!customerRow) {
        const result = db
          .prepare("INSERT INTO Customer (name, phone, createdAt, updatedAt) VALUES (?, ?, datetime('now'), datetime('now'))")
          .run(customer.customerName, customer.customerPhone);
        customerRow = {
          id: result.lastInsertRowid as number,
          name: customer.customerName,
          phone: customer.customerPhone,
        };
      }

      // 创建宠物记录（如果提供了宠物信息）
      let petId = null;
      if (customer.petName && customer.petSpecies) {
        const result = db
          .prepare("INSERT INTO Pet (customerId, name, species, deathDate, createdAt, updatedAt) VALUES (?, ?, ?, datetime('now'), datetime('now'), datetime('now'))")
          .run(customerRow.id, customer.petName, customer.petSpecies);
        petId = result.lastInsertRowid;
      }

      // 创建订单
      const orderNo = generateOrderNo();
      const orderResult = db
        .prepare(
          "INSERT INTO `Order` (orderNo, customerId, totalAmount, status, source, remark, createdAt, updatedAt) VALUES (?, ?, ?, 'pending', ?, ?, datetime('now'), datetime('now'))"
        )
        .run(orderNo, customerRow.id, totalAmount, source, remark || "");

      const orderId = orderResult.lastInsertRowid;

      // 创建订单项目
      for (const item of items) {
        db.prepare(
          "INSERT INTO OrderItem (orderId, serviceId, quantity, price) VALUES (?, ?, ?, ?)"
        ).run(orderId, item.serviceId, item.quantity, item.price);
      }

      return { orderId, orderNo, customerRow };
    });

    const result = createOrder();

    // 订单创建成功后，标记验证码为已使用
    if (source === "online" && verifyCode) {
      db.prepare(
        "UPDATE SmsCode SET used = true WHERE phone = ? AND code = ?"
      ).run(customer.customerPhone, verifyCode);
    }

    return NextResponse.json({
      id: result.orderId,
      orderNo: result.orderNo,
      customer: result.customerRow,
      totalAmount,
      status: "pending",
    });
  } catch (error) {
    console.error("创建订单失败:", error);
    return NextResponse.json(
      { error: "创建订单失败，请重试" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const offset = (page - 1) * limit;

    let query = `
      SELECT o.*, c.name as customerName, c.phone as customerPhone
      FROM "Order" o
      LEFT JOIN Customer c ON o.customerId = c.id
    `;
    let countQuery = 'SELECT COUNT(*) as total FROM "Order" o';
    const params: (string | number)[] = [];

    if (status) {
      query += " WHERE o.status = ?";
      countQuery += " WHERE status = ?";
      params.push(status);
    }

    query += " ORDER BY o.createdAt DESC LIMIT ? OFFSET ?";
    params.push(limit, offset);

    const orders = db.prepare(query).all(...params);
    const { total } = db.prepare(countQuery).get(...(status ? [status] : [])) as { total: number };

    // 获取订单项目
    for (const order of orders as { id: number; items?: unknown[] }[]) {
      const items = db
        .prepare(
          `SELECT oi.*, s.name as serviceName, s.type as serviceType
           FROM OrderItem oi
           LEFT JOIN Service s ON oi.serviceId = s.id
           WHERE oi.orderId = ?`
        )
        .all(order.id);
      order.items = items;
    }

    return NextResponse.json({
      orders,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("获取订单列表失败:", error);
    return NextResponse.json(
      { error: "获取订单列表失败" },
      { status: 500 }
    );
  }
}
