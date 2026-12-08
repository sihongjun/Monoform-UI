import * as root from "./index";
import * as core from "./core";
import * as ai from "./ai";
import * as data from "./data";
import * as charts from "./charts-entry";
import * as effects from "./effects";
import * as backgrounds from "./backgrounds";
import * as catalog from "./catalog";

describe("public package surfaces", () => {
  it("keeps the root entry compatible while exposing focused subpaths", () => {
    expect(root.Button).toBe(core.Button);
    expect(root.AgentInput).toBe(ai.AgentInput);
    expect(root.AICreationInput).toBe(ai.AICreationInput);
    expect(root.ClarificationPrompt).toBe(ai.ClarificationPrompt);
    expect(root.ApprovalRequest).toBe(ai.ApprovalRequest);
    expect(root.PlanReview).toBe(ai.PlanReview);
    expect(root.ModelSelector).toBe(ai.ModelSelector);
    expect(root.ContextMeter).toBe(ai.ContextMeter);
    expect(root.RunOverview).toBe(ai.RunOverview);
    expect(root.TraceViewer).toBe(ai.TraceViewer);
    expect(root.EvaluationSummary).toBe(ai.EvaluationSummary);
    expect(root.PeoplePicker).toBe(core.PeoplePicker);
    expect(root.DataGrid).toBe(data.DataGrid);
    expect(charts.LineChart).toBeDefined();
    expect(charts.BarChart).toBeDefined();
    expect(charts.DonutChart).toBeDefined();
    expect(charts.Sparkline).toBeDefined();
    expect(charts.RadialGauge).toBeDefined();
    expect(root.ImageGeneration).toBe(effects.ImageGeneration);
    expect(root.ThinkingOrbStatus).toBe(effects.ThinkingOrbStatus);
    expect(root.Backdrop).toBe(backgrounds.Backdrop);
    expect(root.Surface).toBe(backgrounds.Surface);
    expect(root.MediaBackdrop).toBe(backgrounds.MediaBackdrop);

    expect("DataGrid" in core).toBe(false);
    expect("AgentInput" in core).toBe(false);
    expect("PeoplePicker" in core).toBe(true);
    expect("ImageGeneration" in core).toBe(false);
    expect("Backdrop" in core).toBe(false);
    expect("LineChart" in core).toBe(false);
    expect("LineChart" in root).toBe(false);
    expect("Button" in ai).toBe(false);
    expect("Button" in data).toBe(false);
    expect("Button" in effects).toBe(false);
  });

  it("publishes category and maturity metadata", () => {
    expect(catalog.componentCategories.length).toBeGreaterThanOrEqual(10);
    expect(
      catalog.componentCatalog.find((item) => item.name === "DataGrid"),
    ).toMatchObject({
      category: "data",
      maturity: "beta",
      kind: "component",
    });
    expect(
      catalog.componentCatalog.find((item) => item.name === "ImageGeneration"),
    ).toMatchObject({
      category: "effects",
      maturity: "experimental",
      kind: "effect",
    });
    expect(
      catalog.componentCatalog.find((item) => item.name === "ThinkingOrbStatus"),
    ).toMatchObject({
      category: "effects",
      maturity: "experimental",
      kind: "effect",
    });
    expect(
      catalog.componentCatalog.find((item) => item.name === "MediaBackdrop"),
    ).toMatchObject({
      category: "foundation",
      maturity: "beta",
      kind: "component",
    });
    expect(
      catalog.componentCatalog.find((item) => item.name === "LineChart"),
    ).toMatchObject({
      category: "charts",
      maturity: "beta",
      kind: "component",
    });
  });

  it("keeps every catalog entry connected to a public runtime export", () => {
    const missing = catalog.componentCatalog
      .filter((item) => !(item.name in (item.category === "charts" ? charts : root)))
      .map((item) => item.name);

    expect(missing).toEqual([]);
  });

  it("exposes the complete menu compound components", () => {
    expect(root.DropdownMenuRadioItem).toBeDefined();
    expect(root.ContextMenuCheckboxItem).toBeDefined();
    expect(root.ContextMenuRadioItem).toBeDefined();
    expect(root.ContextMenuSubTrigger).toBeDefined();
    expect(root.ContextMenuSubContent).toBeDefined();
  });
});
