import Database from "better-sqlite3";
import path from "path";

const dbPath = path.join(__dirname, "dev.db");
const db = new Database(dbPath);

async function main() {
  console.log("🌱 开始种子数据...");

  // 创建服务项目 - 套餐
  const packages = [
    {
      name: "尊享火化套餐",
      type: "package",
      price: 2999,
      description: "包含标准火化、骨灰盒、墓地1年使用、墓碑刻字、追思仪式",
      isActive: 1,
    },
    {
      name: "温馨告别套餐",
      type: "package",
      price: 1999,
      description: "包含火化、环保骨灰盒、基础墓地6个月、简单仪式",
      isActive: 1,
    },
    {
      name: "专属定制套餐",
      type: "package",
      price: 4999,
      description:
        "包含上门接宠、火化、高档骨灰盒、专属墓地2年、个性墓碑、定制纪念品、全程跟拍",
      isActive: 1,
    },
  ];

  const insertService = db.prepare(
    "INSERT INTO Service (name, type, price, description, isActive, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))"
  );

  for (const pkg of packages) {
    insertService.run(pkg.name, pkg.type, pkg.price, pkg.description, pkg.isActive);
  }
  console.log(`✅ 创建了 ${packages.length} 个套餐`);

  // 创建服务项目 - 单项
  const singles = [
    { name: "标准火化", type: "single", price: 800, description: "基础火化服务" },
    { name: "精美骨灰盒", type: "single", price: 299, description: "陶瓷/木质骨灰盒" },
    { name: "墓地年租", type: "single", price: 999, description: "墓位一年使用费" },
    { name: "墓碑刻字", type: "single", price: 199, description: "宠物名字+生卒年" },
    { name: "追思仪式", type: "single", price: 399, description: "30分钟告别仪式" },
    { name: "上门接宠", type: "single", price: 199, description: "专人上门接收宠物遗体" },
    { name: "宠物纪念照", type: "single", price: 99, description: "专业摄影+精修1张" },
    { name: "定制纪念品", type: "single", price: 299, description: "爪印纪念牌/毛发纪念钻" },
  ];

  for (const s of singles) {
    insertService.run(s.name, s.type, s.price, s.description, 1);
  }
  console.log(`✅ 创建了 ${singles.length} 个单项服务`);

  // 创建示例墓位
  const zones = ["A区", "B区", "C区", "D区"];
  const insertPlot = db.prepare(
    "INSERT INTO Plot (code, zone, status, createdAt, updatedAt) VALUES (?, ?, 'available', datetime('now'), datetime('now'))"
  );

  for (const zone of zones) {
    for (let i = 1; i <= 10; i++) {
      const code = `${zone.charAt(0)}-${i.toString().padStart(3, "0")}`;
      insertPlot.run(code, zone);
    }
  }
  console.log(`✅ 创建了 40 个墓位`);

  // 创建管理员账号
  const insertStaff = db.prepare(
    "INSERT INTO Staff (username, passwordHash, name, role, isActive, createdAt, updatedAt) VALUES (?, ?, ?, ?, 1, datetime('now'), datetime('now'))"
  );
  insertStaff.run("admin", "admin123", "系统管理员", "admin");
  insertStaff.run("cashier", "cashier123", "收银员", "cashier");
  console.log("✅ 创建了管理员和收银员账号");

  console.log("");
  console.log("📝 管理员: admin / admin123");
  console.log("📝 收银员: cashier / cashier123");
  console.log("");
  console.log("✨ 种子数据创建完成！");
}

main()
  .catch((e) => {
    console.error("❌ 种子数据创建失败:", e);
    process.exit(1);
  })
  .finally(() => {
    db.close();
  });