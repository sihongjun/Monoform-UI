import { componentCatalog } from "@monoform-ui/react/catalog";
import { actionComponentContracts } from "./actions";
import { extraActionContracts } from "./actions-extra";
import { aiComponentContracts } from "./ai";
import { coreComponentContracts } from "./core";
import { chartComponentContracts } from "./charts";
import { dataComponentContracts } from "./data";
import { effectComponentContracts } from "./effects";
import { feedbackComponentContracts } from "./feedback";
import { foundationComponentContracts } from "./foundation";
import { formComponentContracts } from "./forms";
import { advancedFormContracts } from "./forms-advanced";
import { layerComponentContracts } from "./layers";
import { navigationComponentContracts } from "./navigation";
import { extraNavigationContracts } from "./navigation-extra";
import { patternComponentContracts } from "./patterns";
import { utilityContracts } from "./utilities";
import {
  createStubContract,
  validateComponentDocContract,
  type ComponentDocContract,
  type ComponentDocValidationIssue,
  type DocumentationLevel,
} from "./schema";

export type {
  ComponentDocContract,
  ComponentDocValidationIssue,
  DocumentationLevel,
} from "./schema";

export const componentDocContracts = [
  ...coreComponentContracts,
  ...foundationComponentContracts,
  ...actionComponentContracts,
  ...extraActionContracts,
  ...formComponentContracts,
  ...advancedFormContracts,
  ...feedbackComponentContracts,
  ...layerComponentContracts,
  ...navigationComponentContracts,
  ...extraNavigationContracts,
  ...dataComponentContracts,
  ...chartComponentContracts,
  ...effectComponentContracts,
  ...patternComponentContracts,
  ...utilityContracts,
  ...aiComponentContracts,
];

const explicitContracts = new Map(
  componentDocContracts.map((contract) => [contract.name, contract]),
);

export function getComponentDocContract(name: string): ComponentDocContract {
  const explicit = explicitContracts.get(name);
  if (explicit) return explicit;

  const entry = componentCatalog.find((component) => component.name === name);
  if (!entry) {
    return {
      name,
      level: "stub",
      definition: `${name} 不在当前公开组件目录中。`,
      useWhen: [],
      avoidWhen: ["请先确认组件名称或从组件目录进入。"],
      alternatives: [],
      keywords: [name.toLowerCase()],
      exampleIds: [],
    };
  }

  return createStubContract(entry);
}

export function validateComponentDocContracts(): ComponentDocValidationIssue[] {
  const issues: ComponentDocValidationIssue[] = [];
  const names = new Set<string>();

  for (const contract of componentDocContracts) {
    if (names.has(contract.name)) {
      issues.push({ name: contract.name, message: "文档契约名称重复" });
    }
    names.add(contract.name);
    issues.push(...validateComponentDocContract(contract));
  }

  return issues;
}

export interface DocumentationCoverage {
  total: number;
  counts: Record<DocumentationLevel, number>;
  stubs: string[];
  explicit: number;
}

export function getDocumentationCoverage(): DocumentationCoverage {
  const counts: Record<DocumentationLevel, number> = {
    stub: 0,
    reference: 0,
    complete: 0,
  };
  const stubs: string[] = [];

  for (const component of componentCatalog) {
    const contract = getComponentDocContract(component.name);
    counts[contract.level] += 1;
    if (contract.level === "stub") stubs.push(component.name);
  }

  return {
    total: componentCatalog.length,
    counts,
    stubs,
    explicit: componentDocContracts.length,
  };
}
