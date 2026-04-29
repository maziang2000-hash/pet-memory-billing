"use client";

import { useState, useEffect } from "react";
import { Loader2, MapPin, CheckCircle, Clock, XCircle, Wrench } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Plot {
  id: number;
  code: string;
  zone: string;
  status: string;
  petName: string | null;
  customerName: string | null;
  customerPhone: string | null;
  orderNo: string | null;
  createdAt: string;
}

const statusConfig: Record<string, { label: string; className: string; icon: React.ElementType }> = {
  available: { label: "可用", className: "bg-green-100 text-green-700", icon: CheckCircle },
  occupied: { label: "已占用", className: "bg-blue-100 text-blue-700", icon: MapPin },
  reserved: { label: "已预约", className: "bg-yellow-100 text-yellow-700", icon: Clock },
  maintenance: { label: "维护中", className: "bg-gray-100 text-gray-700", icon: Wrench },
};

export default function AdminPlotsPage() {
  const [plots, setPlots] = useState<Plot[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    fetchPlots();
  }, [statusFilter]);

  async function fetchPlots() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.append("status", statusFilter);
      
      const res = await fetch(`/api/admin/plots?${params}`);
      const data = await res.json();
      setPlots(data);
    } catch (error) {
      console.error("获取墓位列表失败:", error);
    } finally {
      setLoading(false);
    }
  }

  const stats = {
    available: plots.filter(p => p.status === "available").length,
    occupied: plots.filter(p => p.status === "occupied").length,
    reserved: plots.filter(p => p.status === "reserved").length,
    maintenance: plots.filter(p => p.status === "maintenance").length,
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-lg">
        <div className="p-6">
          <h1 className="text-xl font-bold text-rose-600">管理后台</h1>
        </div>
        <nav className="px-4">
          {[
            { title: "仪表盘", href: "/admin" },
            { title: "订单管理", href: "/admin/orders" },
            { title: "服务项目", href: "/admin/services" },
            { title: "客户管理", href: "/admin/customers" },
            { title: "墓位管理", href: "/admin/plots", active: true },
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
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">墓位管理</h2>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          <Card className="bg-green-50 border-green-200">
            <CardContent className="p-4 text-center">
              <div className="text-3xl font-bold text-green-600">{stats.available}</div>
              <div className="text-sm text-green-700">可用</div>
            </CardContent>
          </Card>
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="p-4 text-center">
              <div className="text-3xl font-bold text-blue-600">{stats.occupied}</div>
              <div className="text-sm text-blue-700">已占用</div>
            </CardContent>
          </Card>
          <Card className="bg-yellow-50 border-yellow-200">
            <CardContent className="p-4 text-center">
              <div className="text-3xl font-bold text-yellow-600">{stats.reserved}</div>
              <div className="text-sm text-yellow-700">已预约</div>
            </CardContent>
          </Card>
          <Card className="bg-gray-50 border-gray-200">
            <CardContent className="p-4 text-center">
              <div className="text-3xl font-bold text-gray-600">{stats.maintenance}</div>
              <div className="text-sm text-gray-700">维护中</div>
            </CardContent>
          </Card>
        </div>

        {/* Filter */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex gap-2">
              <button
                onClick={() => setStatusFilter("")}
                className={`px-4 py-2 rounded-lg text-sm ${
                  !statusFilter ? "bg-rose-500 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                全部
              </button>
              {Object.entries(statusConfig).map(([key, config]) => (
                <button
                  key={key}
                  onClick={() => setStatusFilter(key)}
                  className={`px-4 py-2 rounded-lg text-sm ${
                    statusFilter === key ? "bg-rose-500 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {config.label}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Plot Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-rose-500" />
          </div>
        ) : (
          <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
            {plots.map((plot) => {
              const config = statusConfig[plot.status] || statusConfig.available;
              const Icon = config.icon;
              return (
                <Card
                  key={plot.id}
                  className={`hover:shadow-lg transition-shadow cursor-pointer ${
                    plot.status === "available" ? "border-green-300" : ""
                  }`}
                >
                  <CardContent className="p-3 text-center">
                    <div className={`inline-flex items-center justify-center w-10 h-10 rounded-full mb-2 ${
                      plot.status === "available" ? "bg-green-100" :
                      plot.status === "occupied" ? "bg-blue-100" :
                      plot.status === "reserved" ? "bg-yellow-100" : "bg-gray-100"
                    }`}>
                      <Icon className={`w-5 h-5 ${
                        plot.status === "available" ? "text-green-600" :
                        plot.status === "occupied" ? "text-blue-600" :
                        plot.status === "reserved" ? "text-yellow-600" : "text-gray-600"
                      }`} />
                    </div>
                    <div className="font-mono font-bold text-sm">{plot.code}</div>
                    <Badge className={`mt-1 text-xs ${config.className}`}>
                      {config.label}
                    </Badge>
                    {plot.petName && (
                      <div className="text-xs text-gray-500 mt-1 truncate">
                        {plot.petName}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
            
            {plots.length === 0 && (
              <div className="col-span-full text-center py-12 text-gray-400">
                暂无墓位数据
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
