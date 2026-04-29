"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Heart, ArrowLeft, Check, Plus, Minus, Loader2, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface Service {
  id: number;
  name: string;
  type: string;
  price: number;
  description: string | null;
}

interface CartItem {
  service: Service;
  quantity: number;
}

function NewOrderContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [services, setServices] = useState<{ packages: Service[]; singles: Service[] }>({
    packages: [],
    singles: [],
  });
  const [cart, setCart] = useState<CartItem[]>([]);
  const [formData, setFormData] = useState({
    customerName: "",
    customerPhone: "",
    petName: "",
    petSpecies: "",
    remark: "",
  });
  const [verifyCode, setVerifyCode] = useState("");
  const [sendingCode, setSendingCode] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [phoneValid, setPhoneValid] = useState(false);

  useEffect(() => {
    fetchServices();
  }, []);

  useEffect(() => {
    const packageId = searchParams.get("package");
    if (packageId && services.packages.length > 0) {
      const pkg = services.packages.find((p) => p.id === parseInt(packageId));
      if (pkg && !cart.find((item) => item.service.id === pkg.id)) {
        addToCart(pkg);
      }
    }
  }, [searchParams, services]);

  async function fetchServices() {
    try {
      const res = await fetch("/api/services");
      const data = await res.json();
      setServices(data);
    } catch (error) {
      console.error("获取服务列表失败:", error);
    } finally {
      setLoading(false);
    }
  }

  // 验证手机号格式
  function validatePhone(phone: string): boolean {
    return /^1[3-9]\d{9}$/.test(phone);
  }

  // 发送验证码
  async function sendVerifyCode() {
    if (!formData.customerPhone || !validatePhone(formData.customerPhone)) {
      alert("请输入正确的手机号");
      return;
    }

    setSendingCode(true);
    try {
      const res = await fetch("/api/sms/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: formData.customerPhone,
          type: "order",
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setCodeSent(true);
        setCountdown(60);
        alert("验证码已发送，请注意查收");
        // 开始倒计时
        const timer = setInterval(() => {
          setCountdown((prev) => {
            if (prev <= 1) {
              clearInterval(timer);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      } else {
        alert(data.error || "发送失败，请重试");
      }
    } catch (error) {
      console.error("发送验证码失败:", error);
      alert("发送失败，请稍后重试");
    } finally {
      setSendingCode(false);
    }
  }

  // 手机号变化时重置验证码状态
  function handlePhoneChange(value: string) {
    setFormData({ ...formData, customerPhone: value });
    setPhoneValid(validatePhone(value));
    setCodeSent(false);
    setVerifyCode("");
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

  function removeFromCart(serviceId: number) {
    setCart((prev) => {
      const existing = prev.find((item) => item.service.id === serviceId);
      if (existing && existing.quantity > 1) {
        return prev.map((item) =>
          item.service.id === serviceId
            ? { ...item, quantity: item.quantity - 1 }
            : item
        );
      }
      return prev.filter((item) => item.service.id !== serviceId);
    });
  }

  function getCartTotal() {
    return cart.reduce(
      (sum, item) => sum + item.service.price * item.quantity,
      0
    );
  }

  async function handleSubmit() {
    if (!formData.customerName || !formData.customerPhone) {
      alert("请填写客户信息");
      return;
    }
    if (!verifyCode) {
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
          customer: formData,
          items: cart.map((item) => ({
            serviceId: item.service.id,
            quantity: item.quantity,
            price: item.service.price,
          })),
          source: "online",
          verifyCode,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        router.push(`/order/success?orderNo=${data.orderNo}`);
      } else {
        alert("订单提交失败，请重试");
      }
    } catch (error) {
      console.error("提交订单失败:", error);
      alert("订单提交失败，请重试");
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

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-8">
        <Link
          href="/services"
          className="inline-flex items-center text-sm text-gray-600 hover:text-rose-600 mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          返回服务列表
        </Link>
        <h1 className="text-3xl font-bold text-gray-900">在线预约</h1>
        <p className="text-gray-600 mt-2">为您的毛孩子安排最温暖的告别</p>
      </div>

      {/* Steps */}
      <div className="flex items-center gap-4 mb-8">
        {["选择服务", "填写信息", "确认订单"].map((label, index) => (
          <div key={index} className="flex items-center">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                step > index + 1
                  ? "bg-rose-500 text-white"
                  : step === index + 1
                  ? "bg-rose-500 text-white"
                  : "bg-gray-200 text-gray-600"
              }`}
            >
              {step > index + 1 ? <Check className="w-4 h-4" /> : index + 1}
            </div>
            <span
              className={`ml-2 text-sm ${
                step === index + 1 ? "text-rose-600 font-medium" : "text-gray-500"
              }`}
            >
              {label}
            </span>
            {index < 2 && (
              <div className="w-12 h-0.5 bg-gray-200 mx-4" />
            )}
          </div>
        ))}
      </div>

      {/* Step 1: Select Services */}
      {step === 1 && (
        <div className="space-y-8">
          {/* Packages */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-rose-500" />
                选择套餐
              </CardTitle>
              <CardDescription>选择一个基础套餐作为服务起点</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {services.packages.map((pkg) => {
                  const inCart = cart.some((item) => item.service.id === pkg.id);
                  return (
                    <div
                      key={pkg.id}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        inCart
                          ? "border-rose-500 bg-rose-50"
                          : "border-gray-200 hover:border-rose-200"
                      }`}
                      onClick={() => !inCart && addToCart(pkg)}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="font-medium text-gray-900">{pkg.name}</span>
                        {inCart && (
                          <Badge className="bg-rose-500">已选择</Badge>
                        )}
                      </div>
                      <div className="text-2xl font-bold text-rose-600 mb-2">
                        ¥{pkg.price}
                      </div>
                      <p className="text-sm text-gray-500 line-clamp-2">
                        {pkg.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Singles */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-blue-500" />
                增值服务
              </CardTitle>
              <CardDescription>添加额外的服务项目，打造个性化告别仪式</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {services.singles.map((service) => {
                  const inCart = cart.some(
                    (item) => item.service.id === service.id
                  );
                  return (
                    <div
                      key={service.id}
                      className={`p-3 rounded-lg border cursor-pointer transition-all text-center ${
                        inCart
                          ? "border-rose-500 bg-rose-50"
                          : "border-gray-200 hover:border-rose-200"
                      }`}
                      onClick={() => (!inCart ? addToCart(service) : null)}
                    >
                      <div className="font-medium text-gray-900 mb-1">
                        {service.name}
                      </div>
                      <div className="text-rose-600 font-semibold">
                        ¥{service.price}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Cart Summary */}
          {cart.length > 0 && (
            <Card className="border-rose-200 bg-rose-50">
              <CardHeader>
                <CardTitle>已选服务 ({cart.length} 项)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {cart.map((item) => (
                    <div
                      key={item.service.id}
                      className="flex items-center justify-between"
                    >
                      <div>
                        <span className="font-medium">{item.service.name}</span>
                        <span className="text-gray-500 ml-2">
                          × {item.quantity}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-rose-600">
                          ¥{item.service.price * item.quantity}
                        </span>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => removeFromCart(item.service.id)}
                        >
                          <Minus className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 pt-4 border-t border-rose-200 flex justify-between items-center">
                  <span className="text-lg font-semibold">合计</span>
                  <span className="text-2xl font-bold text-rose-600">
                    ¥{getCartTotal()}
                  </span>
                </div>
                <Button
                  className="w-full mt-4 bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600"
                  onClick={() => setStep(2)}
                >
                  下一步：填写信息
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Step 2: Customer Info */}
      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle>客户信息</CardTitle>
            <CardDescription>请填写您的联系信息</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="customerName">您的姓名 *</Label>
                <Input
                  id="customerName"
                  value={formData.customerName}
                  onChange={(e) =>
                    setFormData({ ...formData, customerName: e.target.value })
                  }
                  placeholder="请输入您的姓名"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="customerPhone">手机号码 *</Label>
                <div className="flex gap-2 mt-1">
                  <Input
                    id="customerPhone"
                    value={formData.customerPhone}
                    onChange={(e) => handlePhoneChange(e.target.value)}
                    placeholder="请输入手机号码"
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={sendVerifyCode}
                    disabled={sendingCode || !phoneValid || countdown > 0}
                    className="whitespace-nowrap"
                  >
                    {sendingCode ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : countdown > 0 ? (
                      `${countdown}s`
                    ) : (
                      "获取验证码"
                    )}
                  </Button>
                </div>
              </div>
            </div>

            {/* 验证码 */}
            {phoneValid && (
              <div>
                <Label htmlFor="verifyCode">短信验证码 *</Label>
                <div className="flex gap-2 mt-1">
                  <div className="relative flex-1">
                    <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      id="verifyCode"
                      value={verifyCode}
                      onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                      placeholder="请输入6位验证码"
                      className="pl-10"
                      maxLength={6}
                    />
                  </div>
                </div>
                {!codeSent && (
                  <p className="text-xs text-gray-500 mt-1">点击"获取验证码"后填写收到的短信</p>
                )}
                {codeSent && !verifyCode && (
                  <p className="text-xs text-rose-500 mt-1">请输入收到的验证码</p>
                )}
                {verifyCode && verifyCode.length === 6 && (
                  <p className="text-xs text-green-600 mt-1">✓ 验证码已填写</p>
                )}
              </div>
            )}

            <div className="border-t pt-4 mt-4">
              <h3 className="font-medium mb-4">宠物信息</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="petName">宠物名字</Label>
                  <Input
                    id="petName"
                    value={formData.petName}
                    onChange={(e) =>
                      setFormData({ ...formData, petName: e.target.value })
                    }
                    placeholder="请输入宠物名字"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="petSpecies">宠物类型</Label>
                  <select
                    id="petSpecies"
                    value={formData.petSpecies}
                    onChange={(e) =>
                      setFormData({ ...formData, petSpecies: e.target.value })
                    }
                    className="mt-1 w-full h-10 px-3 rounded-md border border-input bg-white text-sm"
                  >
                    <option value="">请选择</option>
                    <option value="dog">狗狗</option>
                    <option value="cat">猫咪</option>
                    <option value="bird">鸟类</option>
                    <option value="rabbit">兔子</option>
                    <option value="other">其他</option>
                  </select>
                </div>
              </div>
            </div>

            <div>
              <Label htmlFor="remark">备注</Label>
              <textarea
                id="remark"
                value={formData.remark}
                onChange={(e) =>
                  setFormData({ ...formData, remark: e.target.value })
                }
                placeholder="如有特殊需求请在此说明"
                className="mt-1 w-full h-24 px-3 py-2 rounded-md border border-input bg-white text-sm resize-none"
              />
            </div>

            <div className="flex gap-4 pt-4">
              <Button variant="outline" onClick={() => setStep(1)}>
                上一步
              </Button>
              <Button
                className="flex-1 bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600"
                onClick={() => setStep(3)}
                disabled={!formData.customerName || !formData.customerPhone || !verifyCode || verifyCode.length !== 6}
              >
                下一步：确认订单
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Confirm */}
      {step === 3 && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>订单确认</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-rose-50 rounded-lg p-4">
                <h3 className="font-medium mb-2">客户信息</h3>
                <p>姓名：{formData.customerName}</p>
                <p>电话：{formData.customerPhone}</p>
                {formData.petName && <p>宠物：{formData.petName}</p>}
              </div>

              <div>
                <h3 className="font-medium mb-2">已选服务</h3>
                <div className="space-y-2">
                  {cart.map((item) => (
                    <div
                      key={item.service.id}
                      className="flex justify-between items-center py-2 border-b"
                    >
                      <span>
                        {item.service.name} × {item.quantity}
                      </span>
                      <span className="font-semibold">
                        ¥{item.service.price * item.quantity}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between items-center py-4 text-lg font-bold">
                  <span>合计</span>
                  <span className="text-2xl text-rose-600">¥{getCartTotal()}</span>
                </div>
              </div>

              {formData.remark && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-medium mb-1">备注</h3>
                  <p className="text-gray-600">{formData.remark}</p>
                </div>
              )}

              <div className="flex gap-4 pt-4">
                <Button variant="outline" onClick={() => setStep(2)}>
                  修改信息
                </Button>
                <Button
                  className="flex-1 bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600"
                  onClick={handleSubmit}
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      提交中...
                    </>
                  ) : (
                    "确认提交订单"
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

function LoadingFallback() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <Loader2 className="w-8 h-8 animate-spin text-rose-500" />
    </div>
  );
}

export default function NewOrderPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <NewOrderContent />
    </Suspense>
  );
}
