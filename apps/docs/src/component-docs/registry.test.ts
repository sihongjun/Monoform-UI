import { componentCatalog } from "@monoform-ui/react/catalog";
import { describe, expect, it } from "vitest";
import {
  componentDocRegistry,
  getComponentDocSpec,
  tierAComponentNames,
} from "./registry";
import { tierAComponents } from "./tier-a";
import {
  getComponentDocContract,
  getDocumentationCoverage,
  validateComponentDocContracts,
} from "./contracts";

describe("component documentation registry", () => {
  it("covers every Tier A component with a complete definition", () => {
    expect([...tierAComponentNames].sort()).toEqual([...tierAComponents].sort());

    for (const name of tierAComponents) {
      const spec = componentDocRegistry[name];
      expect(spec, name).toBeDefined();
      expect(spec.sizes, name).toContain("md");
      expect(spec.states.length, name).toBeGreaterThan(0);
      expect(spec.props.length, name).toBeGreaterThan(0);
      expect(spec.usage.do.length, name).toBeGreaterThan(0);
      expect(spec.usage.avoid.length, name).toBeGreaterThan(0);
    }
  });

  it("keeps every public catalog entry backed by a complete documentation contract", () => {
    const missing = componentCatalog
      .filter((item) => !getComponentDocSpec(item.name))
      .map((item) => item.name);
    expect(missing).toEqual([]);

    for (const item of componentCatalog) {
      const spec = getComponentDocSpec(item.name);
      expect(spec, item.name).toBeDefined();
      expect(spec?.sizes.length, item.name).toBeGreaterThan(0);
      expect(spec?.states.length, item.name).toBeGreaterThan(0);
      expect(spec?.props.length, item.name).toBeGreaterThan(0);
      expect(spec?.usage.do.length, item.name).toBeGreaterThan(0);
      expect(spec?.usage.avoid.length, item.name).toBeGreaterThan(0);
    }

    expect(new Set(componentCatalog.map((item) => item.name)).size).toBe(
      componentCatalog.length,
    );
  });

  it("validates explicit component documentation contracts", () => {
    expect(validateComponentDocContracts()).toEqual([]);
    const coverage = getDocumentationCoverage();
    expect(coverage.explicit).toBe(componentCatalog.length);
    expect(coverage.counts.complete).toBeGreaterThan(0);
    expect(coverage.counts.reference).toBeGreaterThan(0);
    expect(coverage.stubs).toEqual([]);
  });

  it("requires every Tier A component to have a complete contract", () => {
    for (const name of tierAComponents) {
      const contract = getComponentDocContract(name);
      expect(contract.level, name).toBe("complete");
      expect(contract.anatomy?.length, name).toBeGreaterThan(0);
      expect(contract.behavior?.states.length, name).toBeGreaterThan(0);
      expect(contract.interaction?.keyboard.length, name).toBeGreaterThan(0);
      expect(contract.content, name).toBeDefined();
      expect(contract.visual, name).toBeDefined();
      expect(contract.related?.length, name).toBeGreaterThan(0);
    }
  });

  it("provides component-level contracts for the full AI family", () => {
    const aiComponents = componentCatalog.filter((item) => item.category === "ai");
    expect(aiComponents.length).toBeGreaterThan(0);

    for (const component of aiComponents) {
      const contract = getComponentDocContract(component.name);
      expect(contract.level, component.name).not.toBe("stub");
      expect(contract.definition, component.name).not.toMatch(/分类中的公开/);
      expect(contract.useWhen.length, component.name).toBeGreaterThan(0);
      expect(contract.avoidWhen.length, component.name).toBeGreaterThan(0);
    }
  });
});
