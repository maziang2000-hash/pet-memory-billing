import Link from "next/link";
import { CheckCircle, Heart, ArrowRight, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";

export default async function OrderSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ orderNo?: string }>;
}) {
  const params = await searchParams;
  const orderNo = params.orderNo || "未知";

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-10 h-10 text-green-600" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-4">订单提交成功！</h1>
        <p className="text-gray-600 mb-2">
          感谢您的信任，我们会尽快与您联系。
        </p>
        <p className="text-lg font-semibold text-rose-600 mb-8">
          订单编号：{orderNo}
        </p>

        <div className="bg-rose-50 rounded-2xl p-6 mb-8">
          <div className="flex items-center justify-center gap-2 text-rose-600 mb-4">
            <Heart className="w-5 h-5" />
            <span className="font-medium">温馨提醒</span>
          </div>
          <ul className="text-left text-gray-600 space-y-2 text-sm">
            <li>• 我们的工作人员将在 2 小时内与您电话联系</li>
            <li>• 如有紧急需要，请拨打服务热线：400-888-8888</li>
            <li>• 您可以凭订单编号查询订单状态</li>
          </ul>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/order/lookup">
            <Button variant="outline" className="w-full sm:w-auto">
              查询订单
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
          <Link href="/">
            <Button className="w-full sm:w-auto bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600">
              返回首页
            </Button>
          </Link>
        </div>

        <div className="mt-12 p-4 bg-gray-50 rounded-xl">
          <div className="flex items-center justify-center gap-2 text-gray-600">
            <Phone className="w-4 h-4" />
            <span className="text-sm">如有疑问，请联系我们：400-888-8888</span>
          </div>
        </div>
      </div>
    </div>
  );
}
