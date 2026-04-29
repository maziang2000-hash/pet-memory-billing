import Link from "next/link";
import {
  LayoutDashboard,
  FileText,
  Users,
  DollarSign,
  Package,
  MapPin,
  ShoppingBag,
  Clock,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import db from "@/lib/db";

async function getDashboardData() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStr = today.toISOString().slice(0, 19).replace("T", " ");

  const todayOrders = db.prepare(`
    SELECT "totalAmount" FROM "Order"
    WHERE createdAt >= ? AND status IN ('paid', 'completed')
  `).all(todayStr) as Array<{ totalAmount: number }>;

  const pendingOrders = db.prepare(`
    SELECT COUNT(*) as count FROM "Order" WHERE status = 'pending'
  `).get() as { count: number };

  const totalCustomers = db.prepare(`
    SELECT COUNT(*) as count FROM "Customer"
  `).get() as { count: number };

  const recentOrders = db.prepare(`
    SELECT o.*, c.name as customerName, c.phone as customerPhone
    FROM "Order" o
    LEFT JOIN "Customer" c ON o.customerId = c.id
    ORDER BY o.createdAt DESC
    LIMIT 5
  `).all();

  const todayRevenue = todayOrders.reduce(
    (sum, order) => sum + (order.totalAmount || 0),
    0
  );

  const todayOrdersCount = db.prepare(`
    SELECT COUNT(*) as count FROM "Order" WHERE date(createdAt) = date('now')
  `).get() as { count: number };

  return { todayRevenue, pendingOrders: pendingOrders.count, totalCustomers: totalCustomers.count, recentOrders: recentOrders as any[], todayOrdersCount: todayOrdersCount.count };
}

function getStatusBadge(status: string) {
  const statusMap: Record<string, { label: string; className: string }> = {
    pending: { label: "待支付", className: "bg-yellow-100 text-yellow-800" },
    paid: { label: "已支付", className: "bg-blue-100 text-blue-800" },
    completed: { label: "已完成", className: "bg-green-100 text-green-800" },
    cancelled: { label: "已取消", className: "bg-gray-100 text-gray-800" },
  };
  const config = statusMap[status] || statusMap.pending;
  return (
    <Badge className={config.className}>
      {config.label}
    </Badge>
  );
}

export default async function AdminPage() {
  const { todayRevenue, pendingOrders, totalCustomers, recentOrders, todayOrdersCount } =
    await getDashboardData();

  const menuItems = [
    {
      title: "仪表盘",
      href: "/admin",
      icon: LayoutDashboard,
      active: true,
    },
    {
      title: "订单管理",
      href: "/admin/orders",
      icon: FileText,
    },
    {
      title: "服务项目",
      href: "/admin/services",
      icon: Package,
    },
    {
      title: "客户管理",
      href: "/admin/customers",
      icon: Users,
    },
    {
      title: "墓位管理",
      href: "/admin/plots",
      icon: MapPin,
    },
  ];

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h1 className="text-xl font-bold text-gray-800">管理后台</h1>
          <p className="text-sm text-gray-500">永恒守护</p>
        </div>
        <nav className="p-4 space-y-1">
          {menuItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                item.active
                  ? "bg-emerald-50 text-emerald-700"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              <item.icon className="w-5 h-5" />
              {item.title}
            </Link>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-8">仪表盘</h2>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">今日收入</p>
                  <p className="text-3xl font-bold text-emerald-600">
                    ¥{todayRevenue.toLocaleString()}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">待处理订单</p>
                  <p className="text-3xl font-bold text-yellow-600">
                    {pendingOrders}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center">
                  <Clock className="w-6 h-6 text-yellow-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">客户总数</p>
                  <p className="text-3xl font-bold text-blue-600">
                    {totalCustomers}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">今日订单</p>
                  <p className="text-3xl font-bold text-purple-600">
                    {todayOrdersCount}</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center">
                  <ShoppingBag className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Orders */}
        <Card>
          <CardHeader>
            <CardTitle>最近订单</CardTitle>
          </CardHeader>
          <CardContent>
            {recentOrders.length === 0 ? (
              <p className="text-gray-500 text-center py-8">暂无订单</p>
            ) : (
              <div className="space-y-4">
                {recentOrders.map((order) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between py-3 border-b last:border-0"
                  >
                    <div>
                      <p className="font-medium text-gray-800">
                        {order.customerName || "匿名客户"}
                      </p>
                      <p className="text-sm text-gray-500">
                        {order.customerPhone} · {order.id}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-800">
                        ¥{order.totalAmount?.toLocaleString() || 0}
                      </p>
                      {getStatusBadge(order.status)}
                    </div>
                  </div>
                ))}
              </div>
            )}
            <Link
              href="/admin/orders"
              className="block mt-4 text-center text-emerald-600 hover:text-emerald-700 font-medium"
            >
              查看全部订单 →
            </Link>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
