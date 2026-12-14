import { Image, Scroll, Text, View, token } from "nsh";
import { Button, NumberInput, Slider, Switch, Tab, Tabs, TitleBar } from "nsh/base";
import closeIcon from "./assets/icons/x.svg";
import sunIcon from "./assets/icons/sun.svg";
import moonIcon from "./assets/icons/moon.svg";
import systemIcon from "./assets/icons/device-desktop.svg";
import vibrationIcon from "./assets/icons/device-mobile-vibration.svg";
import {
  DURATION_MAX,
  DURATION_MIN,
  INTENSITY_MAX,
  INTENSITY_MIN,
  INTERVAL_MAX,
  INTERVAL_MIN,
  autostart,
  intensity,
  interval,
  overlayDuration,
  overlayMode,
  paused,
  setAutostart,
  theme,
} from "./config";

const mutedIcon = () => token("muted-foreground");

function FieldLabel(props: { children: string }) {
  return <Text class="text-sm font-medium text-foreground">{props.children}</Text>;
}

function Hint(props: { children: string }) {
  return <Text class="text-sm tabular-nums text-muted-foreground">{props.children}</Text>;
}

export default function SettingsView(props: { onClose: () => void; onTest: () => void }) {
  const numberInput = {
    class: "h-9 flex-1 flex-row items-center rounded-md border border-input bg-background px-1",
    inputClass: "flex-1 text-sm text-center text-foreground",
    decrementButtonClass:
      "size-6 items-center justify-center rounded text-muted-foreground hover:text-foreground active:bg-accent",
    incrementButtonClass:
      "size-6 items-center justify-center rounded text-muted-foreground hover:text-foreground active:bg-accent",
  };

  return (
    <View
      class="h-full w-full flex-col overflow-hidden rounded-lg bg-background text-foreground"
      style={{ minHeight: 0 }}
    >
      {/* The settings window is frameless: its title bar is this row, and
          TitleBar makes dragging it move the window. */}
      <TitleBar class="h-10 shrink-0 border-b border-border">
        <View class="flex-1" />
        <Text class="text-sm font-medium text-foreground">久坐提醒设置</Text>
        <View class="flex-1 flex-row justify-end">
          <Button
            onPress={props.onClose}
            class="size-7 items-center justify-center rounded-md hover:bg-accent active:bg-accent"
            accessibilityLabel="关闭"
          >
            <Image src={closeIcon} style={{ width: 16, height: 16, tintColor: mutedIcon() }} />
          </Button>
        </View>
      </TitleBar>

      <Scroll class="flex-1 rounded-b-lg bg-background" style={{ minHeight: 0 }} contentClass="gap-4 p-5">
        {/* Reminder interval */}
        <View class="gap-2">
          <FieldLabel>提醒间隔</FieldLabel>
          <View class="flex-row items-center gap-2">
            <NumberInput
              value={interval()}
              min={INTERVAL_MIN}
              max={INTERVAL_MAX}
              onChange={({ value }) => {
                if (value === null) return;
                interval.set(Math.min(INTERVAL_MAX, Math.max(INTERVAL_MIN, Math.round(value))));
              }}
              {...numberInput}
            />
            <Hint>分钟</Hint>
          </View>
        </View>

        {/* Shake intensity */}
        <View class="gap-2">
          <View class="flex-row items-center justify-between">
            <FieldLabel>屏幕抖动强度</FieldLabel>
            <Text class="text-sm font-medium tabular-nums text-foreground">{intensity()}</Text>
          </View>
          <Slider
            value={intensity()}
            min={INTENSITY_MIN}
            max={INTENSITY_MAX}
            step={1}
            onChange={({ value }) => {
              const next = Array.isArray(value) ? value[0] : value;
              intensity.set(next);
            }}
            class="h-6"
            trackClass="h-6 justify-center"
            indicatorClass="h-1.5 rounded-full bg-muted"
            rangeClass="rounded-full bg-primary"
            thumbClass="size-4 rounded-full border-2 border-primary bg-background shadow-sm"
          />
        </View>

        {/* Overlay dismiss mode */}
        <View class="gap-2">
          <FieldLabel>提醒窗口关闭方式</FieldLabel>
          <Tabs class="flex-row rounded-lg bg-muted p-1" indicatorClass="inset-y-1 rounded-md bg-background shadow-sm">
            <Tab
              selected={overlayMode() === "auto"}
              onPress={() => overlayMode.set("auto")}
              class="flex-1 items-center rounded-md py-1.5 text-muted-foreground selected:text-foreground"
            >
              <Text class="text-sm font-medium">自动关闭</Text>
            </Tab>
            <Tab
              selected={overlayMode() === "manual"}
              onPress={() => overlayMode.set("manual")}
              class="flex-1 items-center rounded-md py-1.5 text-muted-foreground selected:text-foreground"
            >
              <Text class="text-sm font-medium">手动关闭</Text>
            </Tab>
          </Tabs>
        </View>

        {/* Overlay duration (auto mode only) */}
        <If when={overlayMode() === "auto"}>
          <View class="gap-2">
            <FieldLabel>提醒窗口显示时长（秒）</FieldLabel>
            <View class="flex-row items-center gap-2">
              <NumberInput
                value={overlayDuration()}
                min={DURATION_MIN}
                max={DURATION_MAX}
                onChange={({ value }) => {
                  if (value === null) return;
                  overlayDuration.set(Math.min(DURATION_MAX, Math.max(DURATION_MIN, Math.round(value))));
                }}
                {...numberInput}
              />
              <Hint>秒</Hint>
            </View>
          </View>
        </If>

        {/* Theme: light / dark / system, default follows the OS */}
        <View class="flex-row items-center justify-between">
          <FieldLabel>外观</FieldLabel>
          <Tabs class="flex-row rounded-lg bg-muted p-1" indicatorClass="inset-y-1 rounded-md bg-background shadow-sm">
            <Tab
              selected={theme() === "light"}
              onPress={() => theme.set("light")}
              class="size-8 items-center justify-center rounded-md text-muted-foreground selected:text-foreground"
              accessibilityLabel="浅色"
            >
              <Image src={sunIcon} style={{ width: 16, height: 16, tintColor: mutedIcon() }} />
            </Tab>
            <Tab
              selected={theme() === "dark"}
              onPress={() => theme.set("dark")}
              class="size-8 items-center justify-center rounded-md text-muted-foreground selected:text-foreground"
              accessibilityLabel="深色"
            >
              <Image src={moonIcon} style={{ width: 16, height: 16, tintColor: mutedIcon() }} />
            </Tab>
            <Tab
              selected={theme() === "system"}
              onPress={() => theme.set("system")}
              class="size-8 items-center justify-center rounded-md text-muted-foreground selected:text-foreground"
              accessibilityLabel="跟随系统"
            >
              <Image src={systemIcon} style={{ width: 16, height: 16, tintColor: mutedIcon() }} />
            </Tab>
          </Tabs>
        </View>

        {/* Autostart */}
        <View class="flex-row items-center justify-between">
          <FieldLabel>开机自启动</FieldLabel>
          <Switch
            checked={autostart()}
            onChange={({ checked }) => setAutostart(checked)}
            trackClass="h-5 w-9 flex-row items-center rounded-full bg-muted p-0.5 checked:bg-primary"
            thumbClass="size-4 rounded-full bg-background shadow-sm transition-transform checked:translate-x-4"
          />
        </View>

        {/* Pause: the countdown keeps running, the reminder does not fire */}
        <View class="flex-row items-center justify-between">
          <FieldLabel>暂停提醒</FieldLabel>
          <Switch
            checked={paused()}
            onChange={({ checked }) => paused.set(checked)}
            trackClass="h-5 w-9 flex-row items-center rounded-full bg-muted p-0.5 checked:bg-primary"
            thumbClass="size-4 rounded-full bg-background shadow-sm transition-transform checked:translate-x-4"
          />
        </View>

        {/* Test button */}
        <Button
          onPress={props.onTest}
          class="mt-2 flex-row items-center justify-center gap-2 rounded-(--radius) bg-primary py-2.5 active:opacity-90"
        >
          <Image src={vibrationIcon} style={{ width: 16, height: 16, tintColor: token("primary-foreground") }} />
          <Text class="text-sm font-medium text-primary-foreground">测试抖动</Text>
        </Button>

        {/* Status summary */}
        <Text class="text-center text-xs tabular-nums text-muted-foreground">
          {`每 ${interval()} 分钟提醒一次，强度 ${intensity()} / 10，窗口${
            overlayMode() === "auto" ? `自动关闭（${overlayDuration()} 秒）` : "手动关闭"
          }`}
        </Text>
      </Scroll>
    </View>
  );
}
