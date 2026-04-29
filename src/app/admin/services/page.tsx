"use client";

import { useState, useEffect } from "react";
import { Plus, Pencil, ToggleLeft, ToggleRight, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Service {
  id: number;
  name: string;
  type: string;
  price: number;
  description: string | null;
  isActive: boolean;
}

export default function AdminServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchServices();
  }, []);

  async function fetchServices() {
    try {
      const res = await fetch("/api/admin/services");
      const data = await res.json();
      setServices(data);
    } catch (error) {
      console.error("获取服务列表失败:", error);
    } finally {
      setLoading(false);
    }
  }

  async function toggleActive(service: Service) {
    try {
      const res = await fetch(`/api/admin/services/${service.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !service.isActive }),
      });

      if (res.ok) {
        setServices((prev) =>
          prev.map((s) =>
            s.id === service.id ? { ...s, isActive: !s.isActive } : s
          )
        );
      }
    } catch (error) {
      console.error("更新服务失败:", error);
    }
  }

  async function handleDelete(service: Service) {
    if (!confirm(`确定要删除服务"${service.name}"吗？`)) return;

    try {
      const res = await fetch(`/api/admin/services/${service.id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setServices((prev) => prev.filter((s) => s.id !== service.id));
      }
    } catch (error) {
      console.error("删除服务失败:", error);
    }
  }

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const data = {
      name: formData.get("name") as string,
      type: formData.get("type") as string,
      price: parseFloat(formData.get("price") as string),
      description: formData.get("description") as string || null,
      isActive: formData.get("isActive") === "true",
    };

    try {
      if (editingService) {
        const res = await fetch(`/api/admin/services/${editingService.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        if (res.ok) {
          fetchServices();
          setShowModal(false);
          setEditingService(null);
        }
      } else {
        const res = await fetch("/api/admin/services", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        if (res.ok) {
          fetchServices();
          setShowModal(false);
        }
      }
    } catch (error) {
      console.error("保存服务失败:", error);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-rose-500" />
      </div>
    );
  }

  const packages = services.filter((s) => s.type === "package");
  const singles = services.filter((s) => s.type === "single");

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
            { title: "服务项目", href: "/admin/services", active: true },
            { title: "客户管理", href: "/admin/customers" },
            { title: "墓位管理", href: "/admin/plots" },
            { title: "财务报表", href: "/admin/reports" },
            { title: "系统设置", href: "/admin/settings" },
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
          <h2 className="text-2xl font-bold text-gray-900">服务项目管理</h2>
          <Button
            className="bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600"
            onClick={() => {
              setEditingService(null);
              setShowModal(true);
            }}
          >
            <Plus className="w-4 h-4 mr-2" />
            添加服务
          </Button>
        </div>

        {/* Packages */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>套餐服务</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {packages.map((service) => (
                <div
                  key={service.id}
                  className={`p-4 rounded-lg border ${
                    service.isActive ? "border-gray-200" : "border-gray-300 bg-gray-50"
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-semibold">{service.name}</h3>
                      <Badge
                        className={`mt-1 ${
                          service.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-200 text-gray-500"
                        }`}
                      >
                        {service.isActive ? "已上架" : "已下架"}
                      </Badge>
                    </div>
                    <div className="text-xl font-bold text-rose-600">
                      ¥{service.price}
                    </div>
                  </div>
                  <p className="text-sm text-gray-500 mb-4 line-clamp-2">
                    {service.description || "暂无描述"}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditingService(service);
                        setShowModal(true);
                      }}
                    >
                      <Pencil className="w-3 h-3 mr-1" />
                      编辑
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toggleActive(service)}
                    >
                      {service.isActive ? (
                        <>
                          <ToggleRight className="w-3 h-3 mr-1" />
                          下架
                        </>
                      ) : (
                        <>
                          <ToggleLeft className="w-3 h-3 mr-1" />
                          上架
                        </>
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-red-600 hover:bg-red-50"
                      onClick={() => handleDelete(service)}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              ))}
              {packages.length === 0 && (
                <p className="text-gray-400 col-span-3 text-center py-8">
                  暂无套餐服务
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Singles */}
        <Card>
          <CardHeader>
            <CardTitle>单项服务</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {singles.map((service) => (
                <div
                  key={service.id}
                  className={`p-4 rounded-lg border ${
                    service.isActive ? "border-gray-200" : "border-gray-300 bg-gray-50"
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-medium">{service.name}</h3>
                    <Badge
                      className={`text-xs ${
                        service.isActive
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-200 text-gray-500"
                      }`}
                    >
                      {service.isActive ? "上架" : "下架"}
                    </Badge>
                  </div>
                  <div className="text-lg font-bold text-rose-600 mb-2">
                    ¥{service.price}
                  </div>
                  <p className="text-xs text-gray-500 mb-3">
                    {service.description || "暂无描述"}
                  </p>
                  <div className="flex gap-1">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditingService(service);
                        setShowModal(true);
                      }}
                    >
                      <Pencil className="w-3 h-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toggleActive(service)}
                    >
                      {service.isActive ? (
                        <ToggleRight className="w-3 h-3 text-green-600" />
                      ) : (
                        <ToggleLeft className="w-3 h-3" />
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-red-600 hover:bg-red-50"
                      onClick={() => handleDelete(service)}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              ))}
              {singles.length === 0 && (
                <p className="text-gray-400 col-span-4 text-center py-8">
                  暂无单项服务
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 w-full max-w-md">
              <h3 className="text-lg font-semibold mb-4">
                {editingService ? "编辑服务" : "添加服务"}
              </h3>
              <form onSubmit={handleSave} className="space-y-4">
                <div>
                  <label className="text-sm font-medium">服务名称</label>
                  <Input
                    name="name"
                    defaultValue={editingService?.name}
                    required
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">服务类型</label>
                  <select
                    name="type"
                    defaultValue={editingService?.type || "single"}
                    className="mt-1 w-full h-10 px-3 rounded-md border border-input bg-white"
                  >
                    <option value="package">套餐</option>
                    <option value="single">单项</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium">价格（元）</label>
                  <Input
                    name="price"
                    type="number"
                    step="0.01"
                    defaultValue={editingService?.price}
                    required
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">描述</label>
                  <textarea
                    name="description"
                    defaultValue={editingService?.description || ""}
                    className="mt-1 w-full h-20 px-3 py-2 rounded-md border border-input"
                  />
                </div>
                <input
                  type="hidden"
                  name="isActive"
                  value={editingService?.isActive ? "true" : "true"}
                />
                <div className="flex gap-4 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      setShowModal(false);
                      setEditingService(null);
                    }}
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