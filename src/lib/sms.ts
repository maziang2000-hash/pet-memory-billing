// @ts-nocheck
/**
 * 阿里云短信工具模块
 * 
 * 配置说明：
 * 请在 .env 文件中设置以下环境变量：
 * ALIYUN_ACCESS_KEY_ID - 阿里云 AccessKey ID
 * ALIYUN_ACCESS_KEY_SECRET - 阿里云 AccessKey Secret
 * ALIYUN_SMS_SIGN_NAME - 短信签名名称
 * ALIYUN_SMS_TEMPLATE_CODE - 短信模板CODE
 */

// 阿里云短信配置
const ALIYUN_CONFIG = {
  accessKeyId: process.env.ALIYUN_ACCESS_KEY_ID || "",
  accessKeySecret: process.env.ALIYUN_ACCESS_KEY_SECRET || "",
  signName: process.env.ALIYUN_SMS_SIGN_NAME || "永恒守护",
  templateCode: process.env.ALIYUN_SMS_TEMPLATE_CODE || "SMS_284720001",
};

/**
 * 生成6位数字验证码
 */
export function generateCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * 发送短信验证码
 */
export async function sendSmsCode(
  phone: string,
  code: string,
  type: "order" | "counter" = "order"
): Promise<{ success: boolean; message: string }> {
  // 检查是否配置了阿里云
  if (!ALIYUN_CONFIG.accessKeyId || !ALIYUN_CONFIG.accessKeySecret) {
    console.log(`[模拟模式] 发送验证码 ${code} 到 ${phone}`);
    return { success: true, message: "模拟模式：验证码已生成" };
  }

  try {
    // 动态导入阿里云 SDK
    const Dysmsapi = require("@alicloud/dysmsapi20170525");
    const OpenApi = require("@alicloud/openapi-client");
    const Util = require("@alicloud/tea-util");

    const config = new OpenApi.Config({
      accessKeyId: ALIYUN_CONFIG.accessKeyId,
      accessKeySecret: ALIYUN_CONFIG.accessKeySecret,
    });
    config.endpoint = "dysmsapi.aliyuncs.com";

    const client = new Dysmsapi(config);
    const sendRequest = new Dysmsapi.SendSmsRequest({
      phoneNumbers: phone,
      signName: ALIYUN_CONFIG.signName,
      templateCode: ALIYUN_CONFIG.templateCode,
      templateParam: JSON.stringify({ code }),
    });

    const runtime = new Util.RuntimeOptions({});
    const response = await client.sendSmsWithOptions(sendRequest, runtime);

    if (response.body?.code === "OK") {
      return { success: true, message: "短信发送成功" };
    } else {
      return {
        success: false,
        message: response.body?.message || "短信发送失败",
      };
    }
  } catch (error) {
    console.error("发送短信失败:", error);
    return { success: false, message: "短信发送失败，请稍后重试" };
  }
}
