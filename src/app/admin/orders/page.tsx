"use client";

import { useState, useEffect } from "react";
import { Search, Filter, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface OrderItem {
  id: number;
  quantity: number;
  price: number;
  serviceName: string;
  servicePrice: number;
}

interface Order {
  id: number;
  orderNo: string;
  totalAmount: number;
  status: string;
  source: string;
  createdAt: string;
  paidAt: string | null;
  customerName: string;
  customerPhone: string;
  items: OrderItem[];
}

const statusOptions = [
  { value: "", label: "全部" },
  { value: "pending", label: "待支付" },
  { value: "paid", label: "已支付" },
  { value: "completed", label: "已完成" },
  { value: "cancelled", label: "已取消" },
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchOrders();
  }, [statusFilter, page]);

  async function fetchOrders() {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: page.toString() });
      if (statusFilter) params.append("status", statusFilter);

      const res = await fetch(`/api/admin/orders?${params}`);
      const data = await res.json();

      setOrders(data.orders || []);
      setTotalPages(data.pagination?.totalPages || 1);
    } catch (error) {
      console.error("获取订单失败:", error);
    } finally {
      setLoading(false);
    }
  }

  async function updateStatus(orderId: number, newStatus: string) {
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        fetchOrders();
      }
    } catch (error) {
      console.error("更新状态失败:", error);
    }
  }

  const filteredOrders = orders.filter(
    (order) =>
      order.orderNo.toLowerCase().includes(search.toLowerCase()) ||
      order.customerName.includes(search) ||
      order.customerPhone.includes(search)
  );

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar - Same as admin page */}
      <aside className="w-64 bg-white shadow-lg">
        <div className="p-6">
          <h1 className="text-xl font-bold text-rose-600">管理后台</h1>
        </div>
        <nav className="px-4">
          {[
            { title: "仪表盘", href: "/admin", icon: "LayoutDashboard" },
            { title: "订单管理", href: "/admin/orders", icon: "FileText", active: true },
            { title: "服务项目", href: "/admin/services", icon: "Package" },
            { title: "客户管理", href: "/admin/customers", icon: "Users" },
            { title: "墓位管理", href: "/admin/plots", icon: "MapPin" },
            { title: "财务报表", href: "/admin/reports", icon: "DollarSign" },
            { title: "系统设置", href: "/admin/settings", icon: "Settings" },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg mb-1 transition-colors ${
                item.active
                  ? "bg-rose-50 text-rose-600"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              {item.title}
            </a>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">订单管理</h2>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            导出
          </Button>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex flex-wrap gap-4">
              <div className="flex-1 min-w-[200px] relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="搜索订单号、客户姓名或手机号"
                  className="pl-10"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-2 rounded-md border border-input bg-white text-sm"
              >
                {statusOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </CardContent>
        </Card>

        {/* Orders Table */}
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr className="text-left text-gray-500">
                    <th className="px-6 py-4 font-medium">订单号</th>
                    <th className="px-6 py-4 font-medium">客户信息</th>
                    <th className="px-6 py-4 font-medium">服务项目</th>
                    <th className="px-6 py-4 font-medium">金额</th>
                    <th className="px-6 py-4 font-medium">状态</th>
                    <th className="px-6 py-4 font-medium">来源</th>
                    <th className="px-6 py-4 font-medium">下单时间</th>
                    <th className="px-6 py-4 font-medium">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((order) => (
                    <tr key={order.id} className="border-t hover:bg-gray-50">
                      <td className="px-6 py-4 font-mono text-sm">
                        {order.orderNo}
                      </td>
                      <td className="px-6 py-4">
                        <div>{order.customerName || "匿名客户"}</div>
                        <div className="text-gray-500 text-xs">
                          {order.customerPhone}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="max-w-[200px]">
                          {order.items.map((item) => (
                            <div key={item.id} className="text-xs">
                              {item.serviceName} × {item.quantity}
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4 font-semibold text-rose-600">
                        ¥{order.totalAmount}
                      </td>
                      <td className="px-6 py-4">
                        <Badge
                          className={
                            order.status === "completed"
                              ? "bg-green-100 text-green-700"
                              : order.status === "paid"
                              ? "bg-blue-100 text-blue-700"
                              : order.status === "pending"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-gray-100 text-gray-700"
                          }
                        >
                          {order.status === "completed"
                            ? "已完成"
                            : order.status === "paid"
                            ? "已支付"
                            : order.status === "pending"
                            ? "待支付"
                            : "已取消"}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        {order.source === "online" ? "线上" : "前台"}
                      </td>
                      <td className="px-6 py-4 text-gray-500 text-xs">
                        {new Date(order.createdAt).toLocaleString("zh-CN")}
                      </td>
                      <td className="px-6 py-4">
                        <select
                          value={order.status}
                          onChange={(e) =>
                            updateStatus(order.id, e.target.value)
                          }
                          className="text-xs px-2 py-1 rounded border"
                        >
                          {statusOptions.slice(1).map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                  {filteredOrders.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-6 py-12 text-center text-gray-400">
                        暂无订单数据
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t">
                <p className="text-sm text-gray-500">
                  第 {page} 页，共 {totalPages} 页
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                  >
                    上一页
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                  >
                    下一页
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
