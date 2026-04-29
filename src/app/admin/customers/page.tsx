"use client";

import { useState, useEffect } from "react";
import { Search, Plus, Loader2, Phone, Mail, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Customer {
  id: number;
  name: string;
  phone: string;
  email: string | null;
  address: string | null;
  orderCount: number;
  totalSpent: number;
  createdAt: string;
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    fetchCustomers();
  }, [page]);

  async function fetchCustomers() {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: page.toString() });
      if (search) params.append("search", search);
      
      const res = await fetch(`/api/admin/customers?${params}`);
      const data = await res.json();
      
      setCustomers(data.customers || []);
      setTotalPages(Math.ceil((data.total || 0) / 20));
    } catch (error) {
      console.error("获取客户列表失败:", error);
    } finally {
      setLoading(false);
    }
  }

  function handleSearch() {
    setPage(1);
    fetchCustomers();
  }

  async function handleAddCustomer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    try {
      const res = await fetch("/api/admin/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          phone: formData.get("phone"),
          email: formData.get("email") || null,
          address: formData.get("address") || null,
        }),
      });

      if (res.ok) {
        setShowAddModal(false);
        fetchCustomers();
      }
    } catch (error) {
      console.error("添加客户失败:", error);
    }
  }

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
            { title: "客户管理", href: "/admin/customers", active: true },
            { title: "墓位管理", href: "/admin/plots" },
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
          <h2 className="text-2xl font-bold text-gray-900">客户管理</h2>
          <Button
            className="bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600"
            onClick={() => setShowAddModal(true)}
          >
            <Plus className="w-4 h-4 mr-2" />
            添加客户
          </Button>
        </div>

        {/* Search */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  placeholder="搜索客户姓名或手机号"
                  className="pl-10"
                />
              </div>
              <Button onClick={handleSearch}>搜索</Button>
            </div>
          </CardContent>
        </Card>

        {/* Customer List */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-rose-500" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {customers.map((customer) => (
              <Card key={customer.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-lg">{customer.name}</h3>
                      <Badge className="mt-1 bg-blue-100 text-blue-700">
                        订单 {customer.orderCount} 次
                      </Badge>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-rose-600">
                        ¥{customer.totalSpent?.toLocaleString() || 0}
                      </div>
                      <div className="text-xs text-gray-400">累计消费</div>
                    </div>
                  </div>
                  
                  <div className="space-y-2 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4" />
                      {customer.phone}
                    </div>
                    {customer.email && (
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4" />
                        {customer.email}
                      </div>
                    )}
                    {customer.address && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        <span className="truncate">{customer.address}</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="mt-3 pt-3 border-t text-xs text-gray-400">
                    创建于 {new Date(customer.createdAt).toLocaleDateString("zh-CN")}
                  </div>
                </CardContent>
              </Card>
            ))}
            
            {customers.length === 0 && (
              <div className="col-span-full text-center py-12 text-gray-400">
                暂无客户数据
              </div>
            )}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-6">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              上一页
            </Button>
            <span className="text-sm text-gray-500">
              第 {page} 页，共 {totalPages} 页
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
            >
              下一页
            </Button>
          </div>
        )}

        {/* Add Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 w-full max-w-md">
              <h3 className="text-lg font-semibold mb-4">添加客户</h3>
              <form onSubmit={handleAddCustomer} className="space-y-4">
                <div>
                  <label className="text-sm font-medium">姓名 *</label>
                  <Input name="name" required className="mt-1" />
                </div>
                <div>
                  <label className="text-sm font-medium">手机号 *</label>
                  <Input name="phone" type="tel" required className="mt-1" />
                </div>
                <div>
                  <label className="text-sm font-medium">邮箱</label>
                  <Input name="email" type="email" className="mt-1" />
                </div>
                <div>
                  <label className="text-sm font-medium">地址</label>
                  <Input name="address" className="mt-1" />
                </div>
                <div className="flex gap-4 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1"
                    onClick={() => setShowAddModal(false)}
                  >
                    取消
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1 bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600"
                  >
                    保存
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
