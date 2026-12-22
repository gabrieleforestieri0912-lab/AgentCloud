import type { AssistantSettingsCopy } from "../../assistant-settings";

const copy: AssistantSettingsCopy = {
  tab: "助手",
  intro: "设置助手在聊天中的工作方式：默认由谁回答、用什么语气和语言，以及何时先征求你的同意。",
  defaultAgentTitle: "默认智能体",
  defaultAgentHint: "新聊天会自动选中此智能体。",
  defaultAgentNone: "无：通用助手",
  toneTitle: "回答语气",
  toneHint: "适用于所有聊天和智能体。面向客户的文案仍会遵循业务大脑中的品牌语气。",
  tones: {
    auto: { name: "自动", desc: "助手根据请求自行选择。", sample: "这是昨天的订单汇总，有两处需要核对。" },
    professional: { name: "专业", desc: "清晰有条理，不用表情符号。", sample: "以下是昨天的订单汇总。有两笔订单需要核对。" },
    friendly: { name: "亲切", desc: "热情直接，像同事一样。", sample: "来看看昨天的情况吧！只有两笔订单需要我们一起看一下。" },
    concise: { name: "简洁", desc: "先给答案，不加铺垫。", sample: "昨天：42 笔订单，2 笔待核对（#1081、#1094）。" },
    formal: { name: "正式", desc: "礼貌得体。", sample: "您好，现呈上昨日订单汇总。其中两笔订单需请您核对。" },
  },
  languageTitle: "回答语言",
  languageHint: "与界面语言无关。",
  languageAuto: "我输入时使用的语言",
  confirmTitle: "执行前确认",
  confirmHint: "在聊天中，操作由你提出。你可以在这里选择助手何时停下来询问“要继续吗？”。",
  confirms: {
    default: { name: "仅限编辑和敏感发送", desc: "更改现有文档、发送营销活动或编写代码前会询问。" },
    external: { name: "AgentCloud 之外的任何操作前", desc: "还包括邮件、店铺订单和产品、日历、发票以及社交媒体帖子。创建文件仍会立即执行。" },
    always: { name: "任何操作前", desc: "创建文件和文档前也会停下来询问。" },
  },
  contextTitle: "业务背景",
  contextHint: "品牌、产品和客户：助手在每次聊天中都会考虑这些信息。",
  contextEmpty: "尚未填写。只需两分钟，回答就会更贴合你的业务。",
  contextEdit: "打开业务大脑",
  contextSet: "已为 {brand} 设置",
  saved: "已保存",
  saveError: "未保存：请检查网络连接后重试。",
  signInHint: "登录后即可将这些偏好保存到你的账户。",
};

export default copy;
