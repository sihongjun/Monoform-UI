import { useState } from "react";
import {
  Badge,
  Button,
  Card,
  LocaleProvider,
  SegmentedControl,
  useTheme,
  type ControlSize,
} from "@monoform-ui/react/core";
import {
  componentCatalog,
  componentCategories,
  type ComponentCatalogEntry,
} from "@monoform-ui/react/catalog";
import { getComponentDocSpec, type PreviewState } from "./component-docs/registry";
import {
  getComponentDocContract,
  type DocumentationLevel,
} from "./component-docs/contracts";

const liveSections: Record<ComponentCatalogEntry["category"], string> = {
  foundation: "theme",
  actions: "actions",
  forms: "forms",
  navigation: "navigation",
  "layers-feedback": "overlays",
  data: "data-grid",
  charts: "charts",
  ai: "ai-status",
  effects: "motion-effects",
  patterns: "patterns",
  utilities: "catalog",
};

const packageEntries: Record<ComponentCatalogEntry["category"], string> = {
  foundation: "@monoform-ui/react/core",
  actions: "@monoform-ui/react/core",
  forms: "@monoform-ui/react/core",
  navigation: "@monoform-ui/react/core",
  "layers-feedback": "@monoform-ui/react/core",
  data: "@monoform-ui/react/data",
  charts: "@monoform-ui/react/charts",
  ai: "@monoform-ui/react/ai",
  effects: "@monoform-ui/react/effects",
  patterns: "@monoform-ui/react/core",
  utilities: "@monoform-ui/react/core",
};

const maturityTone = {
  stable: "success",
  beta: "warning",
  experimental: "info",
} as const;

const documentationLevelTone = {
  stub: "warning",
  reference: "info",
  complete: "success",
} as const;

const documentationLevelLabels: Record<DocumentationLevel, string> = {
  stub: "文档待完善",
  reference: "参考文档",
  complete: "完整文档",
};

const previewStateLabels: Record<PreviewState, string> = {
  default: "默认",
  disabled: "禁用",
  loading: "加载",
  error: "错误",
  empty: "空数据",
};

const sizeLabels: Record<ControlSize, string> = {
  sm: "小",
  md: "中",
  lg: "大",
};

export function ComponentDoc({ name }: { name: string }) {
  const component = componentCatalog.find((item) => item.name === name);
  const category = component
    ? componentCategories.find((item) => item.id === component.category)
    : undefined;
  const spec = component ? getComponentDocSpec(component.name) : undefined;
  const contract = component ? getComponentDocContract(component.name) : undefined;
  const { mode, setMode, density, setDensity } = useTheme();
  const [size, setSize] = useState<ControlSize>(
    spec?.sizes.includes("md") ? "md" : (spec?.sizes[0] ?? "md"),
  );
  const [previewState, setPreviewState] = useState<PreviewState>(
    spec?.states[0] ?? "default",
  );
  const [locale, setLocale] = useState("zh-CN");
  const hasContractDetails = Boolean(
    contract?.anatomy?.length ||
    contract?.behavior ||
    contract?.interaction ||
    contract?.content ||
    contract?.visual,
  );
  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (!component || !category || !contract) {
    return (
      <div className="demo-doc-shell">
        <main className="demo-doc-page">
          <a className="demo-doc-back" href="#catalog">
            ← 返回组件目录
          </a>
          <Card>
            <h1>未找到组件</h1>
            <p>请从组件目录选择一个公开组件。</p>
          </Card>
        </main>
      </div>
    );
  }

  const siblings = componentCatalog.filter(
    (item) => item.category === component.category,
  );
  const index = siblings.findIndex((item) => item.name === component.name);
  const previous = siblings[index - 1];
  const next = siblings[index + 1];
  const entry = packageEntries[component.category];

  return (
    <div className="demo-doc-shell">
      <main className="demo-doc-page">
        <header className="demo-doc-header">
          <a className="demo-doc-brand" href="#catalog">
            <span>Monoform UI</span>
            <small>Component reference</small>
          </a>
          <a className="demo-doc-back" href="#catalog">
            返回组件目录
          </a>
        </header>

        <div className="demo-doc-hero">
          <span>{category.label}</span>
          <h1>{component.name}</h1>
          <p>{contract.definition}</p>
          <div className="demo-doc-badges">
            <Badge tone={maturityTone[component.maturity]}>{component.maturity}</Badge>
            <Badge tone={documentationLevelTone[contract.level]}>
              {documentationLevelLabels[contract.level]}
            </Badge>
            <Badge>{component.kind}</Badge>
            <Badge>{component.category}</Badge>
          </div>
        </div>

        {/* component-exception: in-page section jumps use programmatic scrolling without changing the route hash. */}
        <nav className="demo-doc-section-nav" aria-label="组件文档章节">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => scrollToSection("contract-decision")}
          >
            选择
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => scrollToSection("doc-playground")}
          >
            示例
          </Button>
          {hasContractDetails ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => scrollToSection("contract-title")}
            >
              契约
            </Button>
          ) : null}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => scrollToSection("contract-api")}
          >
            API
          </Button>
        </nav>

        <section
          className="demo-doc-decision"
          aria-labelledby="decision-title"
          id="contract-decision"
        >
          <div className="demo-doc-section-title">
            <div>
              <span>Decision guide</span>
              <h2 id="decision-title">先判断是否应该使用</h2>
            </div>
            <p>组件选择先于 API 配置。优先确认场景、边界和替代组件，再进入实时示例。</p>
          </div>
          <div className="demo-doc-decision-grid">
            <div data-kind="use">
              <strong>适用场景</strong>
              <ul>
                {contract.useWhen.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div data-kind="avoid">
              <strong>不适用场景</strong>
              <ul>
                {contract.avoidWhen.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div data-kind="alternatives">
              <strong>替代与相关组件</strong>
              {contract.alternatives.length ? (
                <ul>
                  {contract.alternatives.map((item) => (
                    <li key={`${item.component}-${item.when}`}>
                      <a href={`#component/${encodeURIComponent(item.component)}`}>
                        {item.component}
                      </a>
                      <span>{item.when}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>当前没有更合适的公开替代组件。</p>
              )}
            </div>
          </div>
        </section>

        <div className="demo-doc-global-controls">
          <div>
            <span>主题</span>
            <SegmentedControl
              aria-label="预览主题"
              value={mode}
              onValueChange={setMode}
              options={[
                { value: "light", label: "浅色" },
                { value: "dark", label: "深色" },
                { value: "system", label: "系统" },
              ]}
            />
          </div>
          <div>
            <span>密度</span>
            <SegmentedControl
              aria-label="预览密度"
              value={density}
              onValueChange={setDensity}
              options={[
                { value: "comfortable", label: "舒适" },
                { value: "compact", label: "紧凑" },
              ]}
            />
          </div>
          <div>
            <span>语言</span>
            <SegmentedControl
              aria-label="预览语言"
              value={locale}
              onValueChange={setLocale}
              options={[
                { value: "zh-CN", label: "中文" },
                { value: "en-US", label: "English" },
              ]}
            />
          </div>
        </div>

        {spec ? (
          <section
            className="demo-doc-playground"
            aria-label={`${component.name} Playground`}
            id="doc-playground"
          >
            <header>
              <div>
                <span>{spec.generated ? "API Contract" : "Playground"}</span>
                <h2>{spec.generated ? "公开契约与实时示例入口" : "真实组件交互"}</h2>
              </div>
              <div className="demo-doc-playground-controls">
                {spec.sizes.length > 1 ? (
                  <SegmentedControl
                    aria-label="组件尺寸"
                    value={size}
                    onValueChange={setSize}
                    options={spec.sizes.map((value) => ({
                      value,
                      label: sizeLabels[value],
                    }))}
                  />
                ) : null}
                {spec.states.length > 1 ? (
                  <SegmentedControl
                    aria-label="组件状态"
                    value={previewState}
                    onValueChange={setPreviewState}
                    options={spec.states.map((value) => ({
                      value,
                      label: previewStateLabels[value],
                    }))}
                  />
                ) : null}
              </div>
            </header>
            <LocaleProvider locale={locale}>
              <div className="demo-doc-preview">
                {spec.render({ size, state: previewState })}
              </div>
            </LocaleProvider>
          </section>
        ) : (
          <Card className="demo-doc-partial">
            <strong>该组件当前提供基础说明页</strong>
            <p>关键场景示例将按 Tier B、Tier C 顺序继续补齐。</p>
          </Card>
        )}

        {hasContractDetails ? (
          <section
            className="demo-doc-contract-details"
            aria-labelledby="contract-title"
            id="contract-details"
          >
            <div className="demo-doc-section-title">
              <div>
                <span>Component contract</span>
                <h2 id="contract-title">结构、行为与交互规则</h2>
              </div>
              <p>这些规则描述组件为什么成立，以及组合和实现时不能破坏的边界。</p>
            </div>
            <div className="demo-doc-contract-grid">
              {contract.anatomy?.length ? (
                <Card>
                  <h2>Anatomy</h2>
                  <dl>
                    {contract.anatomy.map((item) => (
                      <div key={item.part}>
                        <dt>{item.part}</dt>
                        <dd>{item.purpose}</dd>
                      </div>
                    ))}
                  </dl>
                </Card>
              ) : null}
              {contract.behavior ? (
                <Card>
                  <h2>Behavior</h2>
                  <p>{contract.behavior.model}</p>
                  <h3>状态</h3>
                  <div className="demo-doc-contract-tags">
                    {contract.behavior.states.map((state) => (
                      <code key={state}>{state}</code>
                    ))}
                  </div>
                  {contract.behavior.events?.length ? (
                    <>
                      <h3>事件</h3>
                      <div className="demo-doc-contract-tags">
                        {contract.behavior.events.map((event) => (
                          <code key={event}>{event}</code>
                        ))}
                      </div>
                    </>
                  ) : null}
                </Card>
              ) : null}
              {contract.interaction ? (
                <Card>
                  <h2>Interaction</h2>
                  <h3>键盘</h3>
                  <ul>
                    {contract.interaction.keyboard.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  <h3>焦点</h3>
                  <p>{contract.interaction.focus}</p>
                  {contract.interaction.pointer?.length ? (
                    <>
                      <h3>指针操作</h3>
                      <ul>
                        {contract.interaction.pointer.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </>
                  ) : null}
                </Card>
              ) : null}
              {contract.content || contract.visual ? (
                <Card>
                  <h2>Content & visual</h2>
                  {contract.content?.labels?.length ? (
                    <>
                      <h3>文案</h3>
                      <ul>
                        {contract.content.labels.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </>
                  ) : null}
                  {contract.content?.empty ? (
                    <>
                      <h3>空状态</h3>
                      <p>{contract.content.empty}</p>
                    </>
                  ) : null}
                  {contract.content?.error ? (
                    <>
                      <h3>错误</h3>
                      <p>{contract.content.error}</p>
                    </>
                  ) : null}
                  {contract.content?.localization ? (
                    <>
                      <h3>本地化</h3>
                      <p>{contract.content.localization}</p>
                    </>
                  ) : null}
                  {contract.visual ? (
                    <>
                      <h3>视觉与响应式</h3>
                      <p>{contract.visual.density}</p>
                      <p>{contract.visual.responsive}</p>
                      {contract.visual.sizes?.length ? (
                        <div className="demo-doc-contract-tags">
                          {contract.visual.sizes.map((size) => (
                            <code key={size}>{size}</code>
                          ))}
                        </div>
                      ) : null}
                    </>
                  ) : null}
                </Card>
              ) : null}
            </div>
          </section>
        ) : null}

        {contract.level === "stub" ? (
          <Card className="demo-doc-partial" data-doc-level="stub">
            <strong>该组件仍是文档存根</strong>
            <p>
              当前页面只保证公开 API 和基础示例可访问。定义、交互边界和适用场景尚未完成，
              不应把它视为完整组件契约。
            </p>
          </Card>
        ) : null}

        <div className="demo-doc-grid">
          <Card>
            <h2>导入</h2>
            <pre
              role="region"
              aria-label="导入示例"
              // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Scrollable code samples need keyboard access.
              tabIndex={0}
            >
              <code>{`import { ${component.name} } from "${entry}";`}</code>
            </pre>
            <p>
              样式中先加载 <code>@monoform-ui/react/core.css</code>
              {component.category === "effects"
                ? "，再加载 effects.css；也可以使用合并的 styles.css。"
                : "；兼容入口可使用合并的 styles.css。"}
            </p>
          </Card>

          <Card>
            <h2>状态与受控能力</h2>
            <p>{component.controlled}</p>
            <h3>键盘行为</h3>
            <p>{component.keyboard}</p>
          </Card>

          <Card>
            <h2>可访问性</h2>
            <p>{component.accessibility}</p>
            <h3>显式覆盖</h3>
            <p>
              组件默认提供中文文案；传入原生 <code>aria-label</code>
              、可见标签或说明时，显式属性优先。
            </p>
          </Card>

          <Card>
            <h2>降级与兼容</h2>
            <p>{component.fallback}</p>
            <h3>兼容范围</h3>
            <p>{component.compatibility}</p>
          </Card>
        </div>

        {spec && spec.matrix !== false ? (
          <>
            <section className="demo-doc-matrix" aria-labelledby="size-matrix-title">
              <div className="demo-doc-section-title">
                <div>
                  <span>Size matrix</span>
                  <h2 id="size-matrix-title">尺寸矩阵</h2>
                </div>
                <p>显式 size 覆盖密度；未传入时继承当前 density。</p>
              </div>
              <LocaleProvider locale={locale}>
                <div className="demo-doc-size-grid">
                  {spec.sizes.map((item) => (
                    <div data-size={item} key={item}>
                      <span>
                        {sizeLabels[item]} · {item}
                      </span>
                      {spec.render({ size: item, state: spec.states[0] })}
                    </div>
                  ))}
                </div>
              </LocaleProvider>
            </section>

            <section className="demo-doc-matrix" aria-labelledby="state-matrix-title">
              <div className="demo-doc-section-title">
                <div>
                  <span>State matrix</span>
                  <h2 id="state-matrix-title">状态矩阵</h2>
                </div>
                <p>交互状态使用真实 props 渲染，键盘与焦点由浏览器测试验证。</p>
              </div>
              <LocaleProvider locale={locale}>
                <div className="demo-doc-state-grid">
                  {spec.states.map((item) => (
                    <div key={item}>
                      <span>
                        {previewStateLabels[item]} · {item}
                      </span>
                      {spec.render({ size, state: item })}
                    </div>
                  ))}
                </div>
              </LocaleProvider>
            </section>

            <section
              className="demo-doc-matrix"
              aria-labelledby="responsive-matrix-title"
            >
              <div className="demo-doc-section-title">
                <div>
                  <span>Responsive matrix</span>
                  <h2 id="responsive-matrix-title">360 / 768 / 1200</h2>
                </div>
                <p>关键状态在窄屏、平板和桌面容器中保持可操作。</p>
              </div>
              <LocaleProvider locale={locale}>
                <div className="demo-doc-responsive-grid">
                  {[360, 768, 1200].map((width) => (
                    <div key={width}>
                      <span>{width}px</span>
                      <div data-width={width}>
                        {spec.render({ size, state: spec.states[0] })}
                      </div>
                    </div>
                  ))}
                </div>
              </LocaleProvider>
            </section>
          </>
        ) : null}

        {spec ? (
          <>
            <Card className="demo-doc-api" id="contract-api">
              <div className="demo-doc-section-title">
                <div>
                  <span>API</span>
                  <h2>主要 Props</h2>
                </div>
                <p>完整 TypeScript 类型由发布包声明文件提供。</p>
              </div>
              <div
                className="demo-doc-table-wrap"
                role="region"
                aria-label="组件行为契约"
                // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Scrollable contract tables need keyboard access.
                tabIndex={0}
              >
                {/* component-exception: documentation API reference table is semantic reference content. */}
                <table>
                  <thead>
                    <tr>
                      <th>属性</th>
                      <th>类型</th>
                      <th>默认值</th>
                      <th>说明</th>
                    </tr>
                  </thead>
                  <tbody>
                    {spec.props.map((row) => (
                      <tr key={row.name}>
                        <td>
                          <code>{row.name}</code>
                        </td>
                        <td>
                          <code>{row.type}</code>
                        </td>
                        <td>{row.defaultValue}</td>
                        <td>{row.description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            <Card className="demo-doc-api demo-doc-keyboard">
              <div className="demo-doc-section-title">
                <div>
                  <span>Keyboard & ARIA</span>
                  <h2>键盘与辅助技术</h2>
                </div>
                <p>显式 aria-label、可见标签与错误说明始终优先。</p>
              </div>
              <div
                className="demo-doc-table-wrap"
                role="region"
                aria-label="组件 API"
                // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Scrollable API tables need keyboard access.
                tabIndex={0}
              >
                {/* component-exception: documentation keyboard contract table is semantic reference content. */}
                <table>
                  <thead>
                    <tr>
                      <th>能力</th>
                      <th>当前契约</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>键盘行为</td>
                      <td>{component.keyboard}</td>
                    </tr>
                    <tr>
                      <td>可访问性</td>
                      <td>{component.accessibility}</td>
                    </tr>
                    <tr>
                      <td>降级</td>
                      <td>{component.fallback}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </Card>

            <section className="demo-doc-usage" aria-label="使用建议">
              <div>
                <span>Do</span>
                <ul>
                  {spec.usage.do.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div data-kind="avoid">
                <span>Don’t</span>
                <ul>
                  {spec.usage.avoid.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </section>
          </>
        ) : null}

        <Card className="demo-doc-example">
          <div>
            <span>实时示例</span>
            <h2>查看交互示例</h2>
            <p>
              当前组件位于“{category.label}”章节。交互状态、主题和响应式布局在
              实时演示中持续验证。
            </p>
          </div>
          <a href={`#${liveSections[component.category]}`}>打开实时示例 →</a>
        </Card>

        {/* component-exception: documentation previous/next navigation is local reference navigation. */}
        <nav className="demo-doc-pagination" aria-label="相邻组件">
          {previous ? (
            <a href={`#component/${encodeURIComponent(previous.name)}`}>
              <small>上一个</small>
              <span>← {previous.name}</span>
            </a>
          ) : (
            <span />
          )}
          {next ? (
            <a href={`#component/${encodeURIComponent(next.name)}`}>
              <small>下一个</small>
              <span>{next.name} →</span>
            </a>
          ) : (
            <span />
          )}
        </nav>
      </main>
    </div>
  );
}
