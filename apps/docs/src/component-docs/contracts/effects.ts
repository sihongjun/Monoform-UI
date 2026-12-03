import type { ComponentDocContract } from "./schema";

function effectContract(
  contract: Omit<ComponentDocContract, "level" | "alternatives"> & {
    alternatives?: ComponentDocContract["alternatives"];
  },
): ComponentDocContract {
  return {
    level: "reference",
    alternatives: contract.alternatives ?? [],
    ...contract,
  };
}

export const effectComponentContracts: ComponentDocContract[] = [
  effectContract({
    name: "BorderBeam",
    definition: "在内容边缘绘制局部高光运动，用于活动、焦点或品牌强调。",
    useWhen: ["需要短时强调一个可交互区域或 AI 输入状态。"],
    avoidWhen: ["装饰会干扰表格、长文本或静态数据阅读时。"],
    alternatives: [{ component: "Surface", when: "只需要静态材质层级。" }],
    behavior: {
      model: "颜色、尺寸、强度和运动阶段由 props 控制，Reduced Motion 下静止。",
      states: ["idle", "active", "paused", "reduced-motion"],
    },
    interaction: {
      keyboard: ["装饰层不新增键盘操作。"],
      focus: "不得阻挡子内容焦点或指针交互。",
    },
    related: ["AgentInput", "VoiceBeam"],
    keywords: ["border beam", "motion", "highlight", "边框光束", "强调"],
    exampleIds: ["border-beam-default"],
  }),
  effectContract({
    name: "ThinkingOrb",
    definition: "以点云球体表达智能体思考、搜索和运行状态。",
    useWhen: ["需要比静态图标更丰富的 AI 活动反馈。"],
    avoidWhen: ["状态必须由文字唯一表达，或动画会干扰核心数据时。"],
    alternatives: [{ component: "AIStatusOrb", when: "需要产品级状态组件。" }],
    behavior: {
      model: "state 驱动动画和色彩，Reduced Motion 下保持静态。",
      states: ["thinking", "searching", "listening", "solving", "speaking", "error"],
    },
    interaction: {
      keyboard: ["效果球不新增键盘操作。"],
      focus: "装饰画布不进入焦点，必须提供可读状态。",
    },
    related: ["AIStatusOrb", "ThinkingOrbStatus"],
    keywords: ["thinking orb", "ai status", "orb", "思考球", "智能体"],
    exampleIds: ["thinking-orb-variants"],
  }),
  effectContract({
    name: "VoiceBeam",
    definition: "将麦克风输入强度映射为局部光束动效。",
    useWhen: ["语音输入需要即时反馈音量或活动程度。"],
    avoidWhen: ["用户未授予麦克风权限或不需要持续语音反馈时。"],
    alternatives: [{ component: "VoiceRing", when: "更适合环形语音反馈。" }],
    behavior: {
      model: "level 和麦克风状态驱动光束强度；权限或能力失败时回退。",
      states: ["idle", "listening", "speaking", "error", "unsupported"],
    },
    interaction: {
      keyboard: ["语音权限和录音操作由明确 Button 控制。"],
      focus: "效果本身不抢焦点，必须提供停止和错误状态。",
    },
    related: ["VoiceRing", "AgentInput"],
    keywords: ["voice beam", "microphone", "audio", "语音", "音量"],
    exampleIds: ["voice-beam-default"],
  }),
  effectContract({
    name: "VoiceRing",
    definition: "以环形视觉反馈表达语音输入、情绪或活动强度。",
    useWhen: ["语音交互需要环形、低噪声的活动反馈。"],
    avoidWhen: ["环形效果会与核心进度或状态环混淆时。"],
    alternatives: [{ component: "VoiceBeam", when: "需要水平或局部语音反馈。" }],
    behavior: {
      model: "level、emotion 和状态驱动环形动画；能力失败时回退。",
      states: ["idle", "listening", "positive", "calm", "negative", "error"],
    },
    interaction: {
      keyboard: ["环形效果不新增键盘操作。"],
      focus: "录音控制必须独立可聚焦并提供状态。",
    },
    related: ["VoiceBeam", "useVoiceRingMicrophone"],
    keywords: ["voice ring", "emotion", "audio", "语音环", "情绪"],
    exampleIds: ["voice-ring-default"],
  }),
  effectContract({
    name: "BotAvatar",
    definition: "以可配置几何体和材质表示机器人或智能体身份。",
    useWhen: ["智能体需要比通用 Bot 图标更有辨识度的头像。"],
    avoidWhen: ["头像会遮挡消息内容或让用户误认为人物照片时。"],
    alternatives: [{ component: "Avatar", when: "使用普通图片或文字头像。" }],
    behavior: {
      model:
        "type、material、shading 和 state 控制形状、材质与活动状态；Mono Flat 默认只绘制纯色轮廓和反色眼睛，浅色模式为黑体白眼，深色模式为白体黑眼。",
      states: ["idle", "working", "sleeping"],
    },
    interaction: {
      keyboard: ["头像本身不可交互。"],
      focus: "可点击身份应由外部 Button 或 Link 提供。",
    },
    related: ["Avatar", "ChatMessage"],
    keywords: ["bot avatar", "robot", "agent identity", "机器人头像", "智能体"],
    exampleIds: ["bot-avatar-gallery"],
  }),
  effectContract({
    name: "MetalFx",
    definition: "为内容提供 WebGL 金属材质和光影效果。",
    useWhen: ["品牌展示或特殊产品表面需要金属材质感。"],
    avoidWhen: ["普通产品表单、数据表或低性能设备上。"],
    alternatives: [{ component: "Surface", when: "需要静态产品材质。" }],
    behavior: {
      model: "WebGL 能力可用时渲染材质，否则保留可读回退内容。",
      states: ["loading", "rendered", "fallback", "reduced-motion"],
    },
    interaction: {
      keyboard: ["金属效果不新增键盘操作。"],
      focus: "效果层不得阻止子内容交互。",
    },
    related: ["MetalText", "MetalBadge"],
    keywords: ["metal", "webgl", "material", "金属", "材质"],
    exampleIds: ["metal-fx-default"],
  }),
  effectContract({
    name: "MetalText",
    definition: "将文本渲染为具有金属反射的产品展示标题。",
    useWhen: ["营销或展示标题需要金属品牌质感。"],
    avoidWhen: ["正文、表单或需要高可读性的密集界面中。"],
    alternatives: [{ component: "Heading", when: "普通产品标题。" }],
    behavior: {
      model: "WebGL 可用时显示反射效果，否则回退为普通文本。",
      states: ["rendered", "fallback"],
    },
    interaction: {
      keyboard: ["标题不新增键盘操作。"],
      focus: "不改变焦点。",
    },
    related: ["MetalFx", "Heading"],
    keywords: ["metal text", "reflection", "title", "金属文字", "标题"],
    exampleIds: ["metal-text-default"],
  }),
  effectContract({
    name: "MetalBadge",
    definition: "在徽标边界上使用金属材质强调品牌或状态。",
    useWhen: ["少量品牌标签需要金属材质识别。"],
    avoidWhen: ["状态需要语义色快速区分时。"],
    alternatives: [{ component: "Badge", when: "需要普通状态语义。" }],
    behavior: {
      model: "金属渲染可用时显示效果，否则保留徽标回退。",
      states: ["rendered", "fallback"],
    },
    interaction: {
      keyboard: ["徽标不可交互。"],
      focus: "不进入焦点顺序。",
    },
    related: ["Badge", "MetalFx"],
    keywords: ["metal badge", "brand", "label", "金属徽标"],
    exampleIds: ["metal-badge-default"],
  }),
  effectContract({
    name: "ImageGeneration",
    definition: "展示图像生成过程的加载、揭示、重生成和静态回退。",
    useWhen: ["需要为图像生成任务提供阶段性视觉反馈。"],
    avoidWhen: ["图片已稳定显示且不需要生成状态时。"],
    alternatives: [
      { component: "Skeleton", when: "只需要加载占位。" },
      { component: "AspectRatio", when: "只需要稳定图片比例。" },
    ],
    behavior: {
      model: "由阶段、ref 和回调控制生成动画，Reduced Motion 或 WebGL 失败时静态回退。",
      states: [
        "loading",
        "revealing",
        "visible",
        "hiding",
        "regenerating",
        "idle",
        "fallback",
        "reduced-motion",
      ],
    },
    interaction: {
      keyboard: ["图像操作由显式 Button 提供。"],
      focus: "效果不得阻止替代文本和操作访问。",
    },
    related: ["AspectRatio", "Skeleton"],
    keywords: ["image generation", "reveal", "loading", "图像生成", "揭示"],
    exampleIds: ["image-generation-default"],
  }),
  effectContract({
    name: "ThinkingOrbStatus",
    definition: "把 Thinking Orb、状态文本和可选耗时组合为水平状态胶囊。",
    useWhen: ["需要在状态动画旁同时展示可读状态与耗时。"],
    avoidWhen: ["只需要静态状态标签时。"],
    alternatives: [{ component: "AIStatusPill", when: "需要产品级标准状态。" }],
    behavior: {
      model: "state 驱动 Orb 与文本，elapsed 显示耗时。",
      states: ["thinking", "searching", "listening", "solving", "speaking", "error"],
    },
    interaction: {
      keyboard: ["状态胶囊不可交互。"],
      focus: "不抢焦点，状态文本保持可读。",
    },
    related: ["ThinkingOrb", "AIStatusPill"],
    keywords: ["thinking status", "orb status", "elapsed", "状态胶囊"],
    exampleIds: ["thinking-orb-status"],
  }),
];
