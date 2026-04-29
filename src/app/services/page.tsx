import Link from "next/link";
import { Heart, Package, Plus, CheckCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import db from "@/lib/db";

async function getServices() {
  const packages = db
    .prepare(
      `SELECT id, name, description, price, image as imageUrl FROM Service WHERE type = 'package' AND isActive = 1 ORDER BY price ASC`
    )
    .all();

  const singles = db
    .prepare(
      `SELECT id, name, description, price, image as imageUrl FROM Service WHERE type = 'single' AND isActive = 1 ORDER BY price ASC`
    )
    .all();

  return {
    packages: packages as Array<{
      id: number;
      name: string;
      description: string;
      price: number;
      imageUrl: string;
    }>,
    singles: singles as Array<{
      id: number;
      name: string;
      description: string;
      price: number;
      imageUrl: string;
    }>,
  };
}

export default async function ServicesPage() {
  const { packages, singles } = await getServices();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 bg-rose-100 text-rose-700 px-4 py-2 rounded-full text-sm font-medium mb-4">
          <Heart className="w-4 h-4" />
          专业服务，温馨告别
        </div>
        <h1 className="text-4xl font-bold text-gray-900 mb-4">服务项目</h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          我们提供多种服务套餐和单项服务，您可以根据需求自由组合，
          为您的毛孩子选择最合适的告别方式。
        </p>
      </div>

      {/* Package Section */}
      <section className="mb-16">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-rose-100 rounded-xl flex items-center justify-center">
            <Package className="w-5 h-5 text-rose-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">套餐服务</h2>
          <span className="text-sm text-gray-500">一站式服务，更便捷</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {packages.map((pkg, index) => (
            <div
              key={pkg.id}
              className={`bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all border ${
                index === 1
                  ? "border-rose-300 ring-2 ring-rose-200"
                  : "border-gray-100"
              }`}
            >
              {index === 1 && (
                <div className="bg-gradient-to-r from-rose-500 to-pink-500 text-white text-center py-2 text-sm font-medium">
                  ⭐ 推荐选择
                </div>
              )}
              <div className="p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {pkg.name}
                </h3>
                <div className="flex items-baseline gap-1 mb-4">
                  <span className="text-3xl font-bold text-rose-600">
                    ¥{pkg.price}
                  </span>
                </div>
                <p className="text-gray-600 text-sm mb-4 min-h-[60px]">
                  {pkg.description}
                </p>
                <Link href={`/order/new?package=${pkg.id}`} className="block">
                  <Button
                    className={`w-full ${
                      index === 1
                        ? "bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600"
                        : ""
                    }`}
                    variant={index === 1 ? "default" : "outline"}
                  >
                    选择套餐
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Single Services Section */}
      <section>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
            <Plus className="w-5 h-5 text-blue-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">单项服务</h2>
          <span className="text-sm text-gray-500">自由组合，个性化定制</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {singles.map((service) => (
            <div
              key={service.id}
              className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 bg-rose-50 rounded-lg flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-rose-500" />
                </div>
                <span className="text-lg font-bold text-rose-600">
                  ¥{service.price}
                </span>
              </div>
              <h3 className="font-medium text-gray-900 mb-1">{service.name}</h3>
              <p className="text-sm text-gray-500 line-clamp-2">
                {service.description}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-8 p-6 bg-gradient-to-r from-rose-50 to-pink-50 rounded-2xl border border-rose-100">
          <h3 className="font-semibold text-gray-900 mb-2">
            💡 如何组合服务？
          </h3>
          <p className="text-gray-600 text-sm mb-4">
            您可以在预约时选择一个基础套餐（如尊享火化套餐），然后根据需要添加任意单项服务，
            如增加墓碑刻字、定制纪念品等，打造专属的告别仪式。
          </p>
          <Link href="/order/new">
            <Button className="bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600">
              开始组合我的服务
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
