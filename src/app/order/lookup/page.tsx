"use client";

import { useState } from "react";
import { Search, FileText, Loader2, Clock, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface OrderItem {
  id: number;
  quantity: number;
  price: number;
  serviceName: string;
}

interface Order {
  id: number;
  orderNo: string;
  totalAmount: number;
  status: string;
  source: string;
  createdAt: string;
  paidAt: string | null;
  items: OrderItem[];
}

const statusMap: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  pending: { label: "待支付", color: "bg-yellow-100 text-yellow-700", icon: Clock },
  paid: { label: "已支付", color: "bg-blue-100 text-blue-700", icon: CheckCircle },
  completed: { label: "已完成", color: "bg-green-100 text-green-700", icon: CheckCircle },
  cancelled: { label: "已取消", color: "bg-gray-100 text-gray-700", icon: XCircle },
};

export default function OrderLookupPage() {
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");

  async function handleSearch() {
    if (!phone.trim()) {
      setError("请输入手机号码");
      return;
    }

    setLoading(true);
    setError("");
    setSearched(true);

    try {
      const res = await fetch(`/api/orders/lookup?phone=${phone}`);
      const data = await res.json();

      if (res.ok) {
        setOrders(data);
      } else {
        setError(data.error || "查询失败");
        setOrders([]);
      }
    } catch (err) {
      setError("网络错误，请重试");
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">订单查询</h1>
        <p className="text-gray-600">输入您的手机号码查询订单状态</p>
      </div>

      <Card className="mb-8">
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="请输入手机号码"
                className="pl-10"
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              />
            </div>
            <Button onClick={handleSearch} disabled={loading}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "查询"}
            </Button>
          </div>
          {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
        </CardContent>
      </Card>

      {searched && orders.length === 0 && !error && (
        <div className="text-center py-12">
          <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">未找到相关订单</p>
        </div>
      )}

      {orders.length > 0 && (
        <div className="space-y-4">
          {orders.map((order) => {
            const status = statusMap[order.status] || statusMap.pending;
            const StatusIcon = status.icon;

            return (
              <Card key={order.id} className="overflow-hidden">
                <div className={`${status.color} px-4 py-2 flex items-center gap-2`}>
                  <StatusIcon className="w-4 h-4" />
                  <span className="text-sm font-medium">{status.label}</span>
                  <span className="ml-auto text-sm">订单号：{order.orderNo}</span>
                </div>
                <CardContent className="pt-4">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <p className="text-sm text-gray-500">下单时间</p>
                      <p className="font-medium">
                        {new Date(order.createdAt).toLocaleString("zh-CN")}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500">订单金额</p>
                      <p className="text-xl font-bold text-rose-600">
                        ¥{order.totalAmount}
                      </p>
                    </div>
                  </div>

                  <div className="border-t pt-4">
                    <p className="text-sm text-gray-500 mb-2">服务项目</p>
                    <div className="space-y-1">
                      {order.items.map((item) => (
                        <div
                          key={item.id}
                          className="flex justify-between text-sm"
                        >
                          <span>
                            {item.serviceName} × {item.quantity}
                          </span>
                          <span className="text-gray-600">
                            ¥{item.price * item.quantity}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {order.paidAt && (
                    <p className="text-sm text-gray-500 mt-4">
                      支付时间：{new Date(order.paidAt).toLocaleString("zh-CN")}
                    </p>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
