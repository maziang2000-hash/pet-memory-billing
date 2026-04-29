import Link from "next/link";
import {
  Heart,
  Scissors,
  Home,
  Calendar,
  Users,
  ClipboardList,
  ArrowRight,
  Clock,
  MapPin,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import db from "@/lib/db";

async function getPackages() {
  const packages = db
    .prepare(
      `SELECT id, name, description, price, image as imageUrl FROM Service WHERE type = 'package' AND isActive = 1 ORDER BY price ASC LIMIT 3`
    )
    .all();
  return packages as Array<{
    id: number;
    name: string;
    description: string;
    price: number;
    imageUrl: string;
  }>;
}

async function getStats() {
  const stats = db
    .prepare(
      `SELECT 
        (SELECT COUNT(*) FROM "Order" WHERE status = 'completed') as completedOrders,
        (SELECT COUNT(*) FROM Plot WHERE status = 'available') as availablePlots,
        (SELECT COUNT(*) FROM Customer) as totalCustomers`
    )
    .get() as {
    completedOrders: number;
    availablePlots: number;
    totalCustomers: number;
  };
  return stats;
}

export default async function HomePage() {
  const [packages, stats] = await Promise.all([getPackages(), getStats()]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-stone-50 to-stone-100">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-stone-200 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                <Heart className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-lg text-stone-800">永恒守护</h1>
                <p className="text-xs text-stone-500">宠物纪念园林</p>
              </div>
            </div>
            <nav className="hidden md:flex items-center gap-6">
              <Link
                href="/services"
                className="text-sm text-stone-600 hover:text-emerald-600 transition-colors"
              >
                服务项目
              </Link>
              <Link
                href="/order/lookup"
                className="text-sm text-stone-600 hover:text-emerald-600 transition-colors"
              >
                查询订单
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-600/10 via-teal-500/10 to-stone-100" />
        <div className="container mx-auto px-4 relative">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-100 rounded-full text-emerald-700 text-sm mb-6">
              <Heart className="w-4 h-4" />
              用爱守护每一份回忆
            </div>
            <h1 className="text-4xl md:text-6xl font-extralight text-stone-800 mb-6 tracking-wide">
              <span className="block">生命归于土地</span>
              <span className="block mt-2 text-emerald-600 italic">灵魂归于自由</span>
            </h1>
            <p className="text-lg text-stone-600 mb-8">
              每一次告别，都是一场生命的礼赞。我们帮助每一位主人，<br />
              为爱宠找到最安宁的归处。
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/services">
                <Button
                  size="lg"
                  className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700"
                >
                  浏览服务项目
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/order/new">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto"
                >
                  <Calendar className="w-4 h-4 mr-2" />
                  在线预约
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-3 gap-8 max-w-2xl mx-auto text-center">
            <div>
              <div className="text-3xl font-bold text-emerald-600">
                {stats.completedOrders}+
              </div>
              <div className="text-sm text-stone-500 mt-1">服务案例</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-emerald-600">
                1000+
              </div>
              <div className="text-sm text-stone-500 mt-1">可用墓位</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-emerald-600">
                {stats.totalCustomers}+
              </div>
              <div className="text-sm text-stone-500 mt-1">服务家庭</div>
            </div>
          </div>
        </div>
      </section>

      {/* Packages */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-stone-800 mb-4">
              服务套餐
            </h2>
            <p className="text-stone-600 max-w-2xl mx-auto">
              我们提供多种专业服务套餐，满足不同需求。所有套餐均包含基础服务，可根据需要添加增值项目。
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {packages.map((pkg) => (
              <Card
                key={pkg.id}
                className="border-0 shadow-lg hover:shadow-xl transition-shadow"
              >
                <div className="h-48 bg-gradient-to-br from-emerald-100 to-teal-100 flex items-center justify-center">
                  <Heart className="w-16 h-16 text-emerald-600/50" />
                </div>
                <CardHeader>
                  <CardTitle className="text-xl">{pkg.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-stone-600 text-sm mb-4 line-clamp-3">
                    {pkg.description}
                  </p>
                  <div className="flex items-baseline gap-1 mb-4">
                    <span className="text-3xl font-bold text-emerald-600">
                      ¥{pkg.price}
                    </span>
                    <span className="text-stone-500">起</span>
                  </div>
                  <Link href={`/services?selected=${pkg.id}`} className="block">
                    <Button className="w-full bg-emerald-600 hover:bg-emerald-700">
                      选择此套餐
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Services Overview */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-stone-800 mb-4">
              服务项目
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            <div className="text-center p-6 rounded-xl bg-stone-50">
              <div className="w-14 h-14 rounded-full bg-rose-100 flex items-center justify-center mx-auto mb-4">
                <Heart className="w-7 h-7 text-rose-600" />
              </div>
              <h3 className="font-semibold text-stone-800 mb-2">宠物火化</h3>
              <p className="text-sm text-stone-500">专业火化设备</p>
            </div>
            <div className="text-center p-6 rounded-xl bg-stone-50">
              <div className="w-14 h-14 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-4">
                <Scissors className="w-7 h-7 text-amber-600" />
              </div>
              <h3 className="font-semibold text-stone-800 mb-2">美容整理</h3>
              <p className="text-sm text-stone-500">让宝贝体面告别</p>
            </div>
            <div className="text-center p-6 rounded-xl bg-stone-50">
              <div className="w-14 h-14 rounded-full bg-stone-200 flex items-center justify-center mx-auto mb-4">
                <Home className="w-7 h-7 text-stone-600" />
              </div>
              <h3 className="font-semibold text-stone-800 mb-2">墓地安葬</h3>
              <p className="text-sm text-stone-500">永久安息之所</p>
            </div>
            <div className="text-center p-6 rounded-xl bg-stone-50">
              <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-4">
                <ClipboardList className="w-7 h-7 text-blue-600" />
              </div>
              <h3 className="font-semibold text-stone-800 mb-2">纪念服务</h3>
              <p className="text-sm text-stone-500">永恒的回忆</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-emerald-600">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8 text-white">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2">24小时服务</h3>
                <p className="text-emerald-100">
                  全天候接听电话，随时响应您的需求
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                <MapPin className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2">市区可上门</h3>
                <p className="text-emerald-100">
                  提供上门接宠服务，方便快捷
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                <Star className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2">专业认证</h3>
                <p className="text-emerald-100">
                  持证经营，规范化服务流程
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <Card className="max-w-3xl mx-auto bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-200">
            <CardContent className="py-12 text-center">
              <h2 className="text-2xl font-bold text-stone-800 mb-4">
                立即预约服务
              </h2>
              <p className="text-stone-600 mb-6">
                填写预约表单，我们的工作人员将在2小时内与您联系确认
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/order/new">
                  <Button
                    size="lg"
                    className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700"
                  >
                    在线预约
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-stone-800 text-stone-300 py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center">
                  <Heart className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-white">永恒守护</h3>
                  <p className="text-xs text-stone-400">宠物纪念园林</p>
                </div>
              </div>
              <p className="text-sm text-stone-400">
                用专业和爱心，为您的爱宠送上最后的温暖。
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">快速链接</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link
                    href="/services"
                    className="hover:text-emerald-400 transition-colors"
                  >
                    服务项目
                  </Link>
                </li>
                <li>
                  <Link
                    href="/order/new"
                    className="hover:text-emerald-400 transition-colors"
                  >
                    在线预约
                  </Link>
                </li>
                <li>
                  <Link
                    href="/order/lookup"
                    className="hover:text-emerald-400 transition-colors"
                  >
                    查询订单
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">服务时间</h4>
              <ul className="space-y-2 text-sm">
                <li>周一至周日</li>
                <li>24小时全天候服务</li>
                <li className="text-emerald-400">紧急联系电话：138-0013-8000</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">地址</h4>
              <p className="text-sm text-stone-400">
                上海市闵行区纪翟路888号
                <br />
                永恒守护宠物纪念园林
              </p>
            </div>
          </div>
          <div className="border-t border-stone-700 mt-8 pt-8 text-center text-sm text-stone-500">
            © 2024 永恒守护宠物纪念园林 版权所有
          </div>
        </div>
      </footer>
    </div>
  );
}
