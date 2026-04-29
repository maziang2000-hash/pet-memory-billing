"use client";

import { useState, useEffect } from "react";
import { Search, Plus, Minus, ShoppingCart, User, Loader2, Check, Smartphone } from "lucide-react";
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
}

interface Customer {
  id: number;
  name: string;
  phone: string;
  pets: { id: number; name: string; species: string }[];
}

interface CartItem {
  service: Service;
  quantity: number;
}

// 验证码状态
interface VerifyCodeState {
  code: string;
  sent: boolean;
  sending: boolean;
  countdown: number;
  verified: boolean;
}

export default function CounterPage() {
  const [loading, setLoading] = useState(true);
  const [services, setServices] = useState<Service[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchPhone, setSearchPhone] = useState("");
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [searching, setSearching] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [verifyCode, setVerifyCode] = useState<VerifyCodeState>({
    code: "",
    sent: false,
    sending: false,
    countdown: 0,
    verified: false,
  });

  useEffect(() => {
    fetchServices();
  }, []);

  async function fetchServices() {
    try {
      const res = await fetch("/api/services");
      const data = await res.json();
      setServices([...data.packages, ...data.singles]);
    } catch (error) {
      console.error("获取服务列表失败:", error);
    } finally {
      setLoading(false);
    }
  }

  async function searchCustomer() {
    if (!searchPhone.trim()) return;

    setSearching(true);
    try {
      const res = await fetch(`/api/customers/${searchPhone}`);
      const data = await res.json();

      if (res.ok && data) {
        setCustomer(data);
        // 搜索成功后自动发送验证码
        await sendVerifyCode();
      } else {
        setCustomer(null);
        alert("未找到该客户，将创建新客户");
      }
    } catch (error) {
      console.error("搜索客户失败:", error);
    } finally {
      setSearching(false);
    }
  }

  // 发送验证码
  async function sendVerifyCode() {
    if (!searchPhone.trim() || !/^1[3-9]\d{9}$/.test(searchPhone)) {
      alert("请输入正确的手机号");
      return;
    }

    setVerifyCode((prev) => ({ ...prev, sending: true }));
    try {
      const res = await fetch("/api/sms/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: searchPhone,
          type: "counter",
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setVerifyCode((prev) => ({
          ...prev,
          sent: true,
          countdown: 60,
          sending: false,
        }));
        alert("验证码已发送，请注意查收");
        // 开始倒计时
        const timer = setInterval(() => {
          setVerifyCode((prev) => {
            if (prev.countdown <= 1) {
              clearInterval(timer);
              return { ...prev, countdown: 0 };
            }
            return { ...prev, countdown: prev.countdown - 1 };
          });
        }, 1000);
      } else {
        alert(data.error || "发送失败，请重试");
        setVerifyCode((prev) => ({ ...prev, sending: false }));
      }
    } catch (error) {
      console.error("发送验证码失败:", error);
      alert("发送失败，请稍后重试");
      setVerifyCode((prev) => ({ ...prev, sending: false }));
    }
  }

  function addToCart(service: Service) {
    setCart((prev) => {
      const existing = prev.find((item) => item.service.id === service.id);
      if (existing) {
        return prev.map((item) =>
          item.service.id === service.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { service, quantity: 1 }];
    });
  }

  function updateQuantity(serviceId: number, delta: number) {
    setCart((prev) => {
      const existing = prev.find((item) => item.service.id === serviceId);
      if (existing) {
        const newQty = existing.quantity + delta;
        if (newQty <= 0) {
          return prev.filter((item) => item.service.id !== serviceId);
        }
        return prev.map((item) =>
          item.service.id === serviceId ? { ...item, quantity: newQty } : item
        );
      }
      return prev;
    });
  }

  function getTotal() {
    return cart.reduce(
      (sum, item) => sum + item.service.price * item.quantity,
      0
    );
  }

  async function handleCheckout() {
    if (!customer) {
      alert("请先搜索客户");
      return;
    }

    if (!verifyCode.code || verifyCode.code.length !== 6) {
      alert("请输入验证码");
      return;
    }

    if (cart.length === 0) {
      alert("请选择服务项目");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: {
            customerName: customer.name,
            customerPhone: customer.phone,
          },
          items: cart.map((item) => ({
            serviceId: item.service.id,
            quantity: item.quantity,
            price: item.service.price,
          })),
          source: "counter",
          verifyCode: verifyCode.code,
        }),
      });

      if (res.ok) {
        setSuccess(true);
        setCart([]);
        setCustomer(null);
        setSearchPhone("");
        setVerifyCode({
          code: "",
          sent: false,
          sending: false,
          countdown: 0,
          verified: false,
        });
        setTimeout(() => setSuccess(false), 3000);
      } else {
        alert("下单失败，请重试");
      }
    } catch (error) {
      console.error("下单失败:", error);
      alert("下单失败，请重试");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-rose-500" />
      </div>
    );
  }

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px]">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
          <Check className="w-10 h-10 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">收款成功！</h2>
        <p className="text-gray-600 mb-4">订单已创建完成</p>
        <Button onClick={() => setSuccess(false)}>继续收款</Button>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-8rem)] gap-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Left: Services */}
      <div className="flex-1 overflow-auto">
        <h2 className="text-xl font-bold mb-4">选择服务</h2>
        <div className="grid grid-cols-2 gap-3">
          {services.map((service) => {
            const inCart = cart.some((item) => item.service.id === service.id);
            return (
              <div
                key={service.id}
                className={`p-3 rounded-lg border cursor-pointer transition-all ${
                  inCart
                    ? "border-rose-500 bg-rose-50"
                    : "border-gray-200 hover:border-rose-200"
                }`}
                onClick={() => addToCart(service)}
              >
                <div className="flex justify-between items-start mb-1">
                  <span className="font-medium text-sm">{service.name}</span>
                  {inCart && (
                    <Badge className="bg-rose-500 text-xs">已选</Badge>
                  )}
                </div>
                <div className="text-rose-600 font-semibold text-lg">
                  ¥{service.price}
                </div>
                <p className="text-xs text-gray-500 line-clamp-1 mt-1">
                  {service.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right: Cart & Customer */}
      <div className="w-96 flex flex-col gap-4">
        {/* Customer Search */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <User className="w-5 h-5" />
              客户信息
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Input
                value={searchPhone}
                onChange={(e) => setSearchPhone(e.target.value)}
                placeholder="输入手机号搜索"
                onKeyDown={(e) => e.key === "Enter" && searchCustomer()}
              />
              <Button onClick={searchCustomer} disabled={searching}>
                {searching ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Search className="w-4 h-4" />
                )}
              </Button>
            </div>
            {customer && (
              <div className="mt-3 p-3 bg-rose-50 rounded-lg">
                <p className="font-medium">{customer.name}</p>
                <p className="text-sm text-gray-600">{customer.phone}</p>
                {customer.pets.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {customer.pets.map((pet) => (
                      <Badge key={pet.id} variant="outline" className="text-xs">
                        {pet.name} ({pet.species})
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* 验证码 */}
        {customer && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Smartphone className="w-5 h-5" />
                验证码验证
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    value={verifyCode.code}
                    onChange={(e) =>
                      setVerifyCode((prev) => ({
                        ...prev,
                        code: e.target.value.replace(/\D/g, "").slice(0, 6),
                      }))
                    }
                    placeholder="输入6位验证码"
                    className="pl-10"
                    maxLength={6}
                  />
                </div>
                <Button
                  variant="outline"
                  onClick={sendVerifyCode}
                  disabled={verifyCode.sending || verifyCode.countdown > 0}
                >
                  {verifyCode.sending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : verifyCode.countdown > 0 ? (
                    `${verifyCode.countdown}s`
                  ) : verifyCode.sent ? (
                    "重新获取"
                  ) : (
                    "获取验证码"
                  )}
                </Button>
              </div>
              {verifyCode.sent && !verifyCode.code && (
                <p className="text-xs text-rose-500 mt-2">请输入收到的验证码</p>
              )}
              {verifyCode.code && verifyCode.code.length === 6 && (
                <p className="text-xs text-green-600 mt-2">✓ 验证码已填写</p>
              )}
            </CardContent>
          </Card>
        )}

        {/* Cart */}
        <Card className="flex-1 flex flex-col">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <ShoppingCart className="w-5 h-5" />
              购物车 ({cart.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col">
            <div className="flex-1 overflow-auto space-y-3">
              {cart.map((item) => (
                <div
                  key={item.service.id}
                  className="flex items-center justify-between"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">
                      {item.service.name}
                    </p>
                    <p className="text-rose-600 text-sm">
                      ¥{item.service.price}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 ml-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateQuantity(item.service.id, -1)}
                    >
                      <Minus className="w-3 h-3" />
                    </Button>
                    <span className="w-8 text-center">{item.quantity}</span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateQuantity(item.service.id, 1)}
                    >
                      <Plus className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              ))}
              {cart.length === 0 && (
                <p className="text-center text-gray-400 py-8">
                  购物车为空，请选择服务
                </p>
              )}
            </div>

            <div className="border-t pt-4 mt-4">
              <div className="flex justify-between items-center mb-4">
                <span className="text-lg font-semibold">合计</span>
                <span className="text-2xl font-bold text-rose-600">
                  ¥{getTotal()}
                </span>
              </div>
              <Button
                className="w-full bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600"
                size="lg"
                onClick={handleCheckout}
                disabled={!customer || !verifyCode.code || verifyCode.code.length !== 6 || cart.length === 0 || submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    处理中...
                  </>
                ) : (
                  "确认收款"
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
