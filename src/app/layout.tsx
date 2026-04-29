import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import {
  Heart,
  Home,
  ShoppingBag,
  FileText,
  ClipboardList,
} from "lucide-react";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "宠物纪念园林 - 让爱延续",
  description: "专业宠物善后服务，给您的毛孩子一个有爱的归宿",
};

function NavLink({
  href,
  children,
  icon: Icon,
}: {
  href: string;
  children: React.ReactNode;
  icon: React.ElementType;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-rose-600 transition-colors"
    >
      <Icon className="w-4 h-4" />
      {children}
    </Link>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-screen bg-gradient-to-b from-rose-50 to-white`}
      >
        {/* Header */}
        <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-rose-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              {/* Logo */}
              <Link href="/" className="flex items-center gap-2">
                <div className="w-10 h-10 bg-gradient-to-br from-rose-500 to-pink-400 rounded-full flex items-center justify-center">
                  <Heart className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold text-gray-800">
                  宠物纪念园林
                </span>
              </Link>

              {/* Navigation */}
              <nav className="flex items-center gap-6">
                <NavLink href="/" icon={Home}>
                  首页
                </NavLink>
                <NavLink href="/services" icon={ShoppingBag}>
                  服务项目
                </NavLink>
                <NavLink href="/order/new" icon={FileText}>
                  在线预约
                </NavLink>
                <NavLink href="/order/lookup" icon={ClipboardList}>
                  订单查询
                </NavLink>
              </nav>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1">{children}</main>

        {/* Footer */}
        <footer className="bg-gray-800 text-gray-300 py-8 mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-sm">
              © 2026 宠物纪念园林 · 让每一份爱都被温柔以待
            </p>
            <p className="text-xs mt-2 text-gray-500">
              服务热线：400-888-8888 · 地址：上海市静安区
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
