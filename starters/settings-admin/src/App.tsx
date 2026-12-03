import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  AppShell,
  Badge,
  Button,
  Card,
  CardContent,
  Container,
  Field,
  Input,
  NavMenu,
  PageHeader,
  Select,
  Sidebar,
  Stack,
  Switch,
  Text,
  Textarea,
  type NavMenuGroup,
} from "@monoform-ui/react/core";
import { Save, Settings2, ShieldCheck } from "lucide-react";

const schema = z.object({
  name: z.string().min(2, "请输入至少 2 个字符"),
  slug: z
    .string()
    .min(2, "请输入工作区标识")
    .regex(/^[a-z0-9-]+$/, "仅支持小写字母、数字和连字符"),
  description: z.string().max(160, "描述不能超过 160 个字符"),
  plan: z.enum(["starter", "team", "enterprise"]),
  alerts: z.boolean(),
});

type SettingsValues = z.infer<typeof schema>;

const navigation: NavMenuGroup[] = [
  {
    id: "settings",
    label: "Settings",
    items: [
      { id: "general", label: "基础设置", href: "#general" },
      { id: "members", label: "成员与权限", href: "#members" },
      { id: "security", label: "安全", href: "#security" },
    ],
  },
];

export function App() {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm<SettingsValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "Northstar 运营中心",
      slug: "northstar-ops",
      description: "平台团队用于运行、审计和自动化任务的共享工作区。",
      plan: "team",
      alerts: true,
    },
  });

  const submit = async () => {
    await new Promise((resolve) => setTimeout(resolve, 450));
  };

  return (
    <AppShell
      header={
        <Stack direction="row" align="center" justify="space-between">
          <Stack direction="row" gap="2" align="center">
            <Settings2 size={16} aria-hidden="true" />
            <strong>Northstar</strong>
          </Stack>
          {isSubmitSuccessful ? (
            <Badge tone="success">已保存</Badge>
          ) : (
            <Badge tone="neutral">未保存</Badge>
          )}
        </Stack>
      }
      sidebar={
        <Sidebar header={<Text weight="medium">设置</Text>}>
          <NavMenu groups={navigation} activeId="general" />
        </Sidebar>
      }
    >
      <Container size="md">
        <Stack gap="5">
          <PageHeader
            title="工作区设置"
            description="Monoform Field 与 React Hook Form、Zod 组合使用。"
            status={isSubmitSuccessful ? <Badge tone="success">已保存</Badge> : undefined}
          />
          <form noValidate onSubmit={handleSubmit(submit)}>
            <Card>
              <CardContent>
                <Stack gap="5">
                  <Field
                    label="工作区名称"
                    required
                    error={errors.name?.message}
                    hint="显示在导航、邀请邮件和账单中。"
                  >
                    <Input {...register("name")} />
                  </Field>
                  <Field
                    label="工作区标识"
                    required
                    error={errors.slug?.message}
                    hint="用于登录 URL 和 API 命名空间。"
                  >
                    <Input {...register("slug")} />
                  </Field>
                  <Field
                    label="描述"
                    error={errors.description?.message}
                    hint={`${watch("description").length}/160 个字符`}
                  >
                    <Textarea rows={4} {...register("description")} />
                  </Field>
                  <Field label="套餐" error={errors.plan?.message}>
                    <Select
                      value={watch("plan")}
                      onValueChange={(value) =>
                        setValue("plan", value as SettingsValues["plan"], {
                          shouldDirty: true,
                          shouldValidate: true,
                        })
                      }
                      options={[
                        { value: "starter", label: "Starter" },
                        { value: "team", label: "Team" },
                        { value: "enterprise", label: "Enterprise" },
                      ]}
                    />
                  </Field>
                  <Field
                    label="运行告警"
                    hint="失败率超过 5% 或连续失败三次时通知管理员。"
                  >
                    <Switch
                      checked={watch("alerts")}
                      onCheckedChange={(checked) =>
                        setValue("alerts", checked, {
                          shouldDirty: true,
                          shouldValidate: true,
                        })
                      }
                    />
                  </Field>
                  <Stack direction="row" gap="2" align="center">
                    <ShieldCheck size={15} aria-hidden="true" />
                    <Text size="sm" tone="muted">
                      数据驻留已启用。企业套餐可配置专属区域。
                    </Text>
                  </Stack>
                  <Stack direction="row" justify="flex-end">
                    <Button
                      type="submit"
                      loading={isSubmitting}
                      leadingIcon={<Save size={14} aria-hidden="true" />}
                    >
                      保存设置
                    </Button>
                  </Stack>
                </Stack>
              </CardContent>
            </Card>
          </form>
        </Stack>
      </Container>
    </AppShell>
  );
}
