import { componentCatalog, type ComponentCatalogEntry } from "@monoform-ui/react/catalog";

export type DocumentationLevel = "stub" | "reference" | "complete";

export interface DocAlternative {
  component: string;
  when: string;
}

export interface DocAnatomyItem {
  part: string;
  purpose: string;
}

export interface ComponentDocContract {
  name: string;
  level: DocumentationLevel;
  definition: string;
  useWhen: string[];
  avoidWhen: string[];
  alternatives: DocAlternative[];
  anatomy?: DocAnatomyItem[];
  behavior?: {
    model: string;
    states: string[];
    events?: string[];
  };
  interaction?: {
    keyboard: string[];
    focus: string;
    pointer?: string[];
  };
  content?: {
    labels?: string[];
    empty?: string;
    error?: string;
    localization?: string;
  };
  visual?: {
    sizes?: string[];
    density?: string;
    responsive?: string;
  };
  related?: string[];
  migration?: string;
  keywords: string[];
  exampleIds: string[];
}

export interface ComponentDocValidationIssue {
  name: string;
  message: string;
}

const catalogNames = new Set(componentCatalog.map((entry) => entry.name));

function nonEmpty(value: string) {
  return value.trim().length > 0;
}

export function validateComponentDocContract(
  contract: ComponentDocContract,
): ComponentDocValidationIssue[] {
  const issues: ComponentDocValidationIssue[] = [];
  const add = (message: string) => issues.push({ name: contract.name, message });
  const entry = componentCatalog.find((component) => component.name === contract.name);

  if (!catalogNames.has(contract.name)) add("组件不在公开 catalog 中");
  if (!nonEmpty(contract.definition)) add("definition 不能为空");
  if (!contract.useWhen.length) add("至少需要一条 useWhen");
  if (!contract.avoidWhen.length) add("至少需要一条 avoidWhen");
  if (!contract.keywords.length) add("至少需要一个搜索关键词");
  if (!contract.exampleIds.length) add("至少需要一个示例 ID");

  for (const alternative of contract.alternatives) {
    if (!nonEmpty(alternative.component) || !nonEmpty(alternative.when)) {
      add("alternatives 必须同时包含 component 和 when");
    } else if (!catalogNames.has(alternative.component)) {
      add(`替代组件 ${alternative.component} 不在公开 catalog 中`);
    }
  }

  if (contract.level !== "stub" && entry) {
    const isUiSurface =
      entry.kind === "component" || entry.kind === "pattern" || entry.kind === "effect";

    if (isUiSurface) {
      if (entry.kind !== "effect" && !contract.anatomy?.length) {
        add(`${contract.level} 文档必须包含 anatomy`);
      }
      if (!contract.behavior?.model) add(`${contract.level} 文档必须包含 behavior.model`);
      if (!contract.behavior?.states.length) {
        add(`${contract.level} 文档必须包含 behavior.states`);
      }
      if (!contract.interaction?.keyboard.length) {
        add(`${contract.level} 文档必须包含 keyboard`);
      }
      if (!contract.interaction?.focus) {
        add(`${contract.level} 文档必须包含 focus`);
      }
    }
  }

  if (contract.level === "complete") {
    if (!contract.content) add("complete 文档必须包含 content");
    if (!contract.visual) add("complete 文档必须包含 visual");
    if (!contract.related?.length) add("complete 文档必须包含 related");
  }

  return issues;
}

export function createStubContract(entry: ComponentCatalogEntry): ComponentDocContract {
  return {
    name: entry.name,
    level: "stub",
    definition: `${entry.name} 是 ${entry.category} 分类中的公开${entry.kind}，详细定义和选择规则仍在补充。`,
    useWhen: ["查看当前公开 API 和基础交互示例。"],
    avoidWhen: ["在完整定义、替代项和边界条件补齐前用于关键业务决策。"],
    alternatives: [],
    keywords: [entry.name.toLowerCase(), entry.category, entry.kind],
    exampleIds: [`generated-${entry.name}`],
  };
}
