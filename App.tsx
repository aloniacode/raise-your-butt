import { Notifications, Storage, cleanup, effect, mount, setColorScheme, signal } from "nsh";
import { Application, Tray, Window, displays } from "nsh/desktop";
import appIcon from "./assets/icon.png";
import SettingsView from "./SettingsView";
import OverlayView from "./OverlayView";
import {
  SETTINGS_STORAGE_KEY,
  THEME_STORAGE_KEY,
  autostart,
  interval,
  intensity,
  loaded,
  loadStored,
  overlayDuration,
  overlayMode,
  paused,
  settingsJson,
  theme,
} from "./config";
import { hideOverlay, manualMode, overlayCreated, shakeToken } from "./overlay";

function App() {
  // The settings window is created on first use and then hidden, not closed:
  // hiding it leaves the app running in the tray.
  const settingsCreated = signal(false);
  let hideTimer: number | undefined;
  let reminderTimer: number | undefined;

  function showSettings() {
    const win = Window.get("settings");
    if (win) win.focus();
    else settingsCreated.set(true);
  }

  function hideSettings() {
    Window.get("settings")?.hide();
  }

  function presentOverlay() {
    manualMode.set(overlayMode() === "manual");
    const win = Window.get("overlay");
    if (win) win.show();
    else overlayCreated.set(true);
    shakeToken.update((n) => n + 1);
    clearTimeout(hideTimer);
    hideTimer = undefined;
    if (overlayMode() === "auto") {
      hideTimer = setTimeout(hideOverlay, 800 + overlayDuration() * 1000);
    }
  }

  function fireReminder() {
    if (paused()) return;
    Notifications.show({
      id: "reminder",
      title: "久坐提醒",
      body: "该起身活动啦！久坐伤身，起来走走吧",
    }).catch(() => {});
    presentOverlay();
  }

  // The countdown restarts when the interval changes; a reminder rearms it.
  function armReminder() {
    clearTimeout(reminderTimer);
    reminderTimer = setTimeout(() => {
      fireReminder();
      armReminder();
    }, interval() * 60_000);
  }
  effect(() => {
    interval();
    armReminder();
  });
  cleanup(() => {
    clearTimeout(reminderTimer);
    clearTimeout(hideTimer);
  });

  // Theme follows the setting, and the setting is kept across launches.
  effect(() => {
    const value = theme();
    setColorScheme(value);
    if (loaded()) Storage.setItem(THEME_STORAGE_KEY, value).catch(() => {});
  });

  effect(() => {
    const json = settingsJson();
    if (!loaded()) return;
    Storage.setItem(SETTINGS_STORAGE_KEY, json).catch(() => {});
  });

  effect(() => {
    Tray.set({
      icon: appIcon,
      tooltip: "久坐提醒",
      onClick: showSettings,
      menu: [
        { label: "设置", onSelect: showSettings },
        { type: "separator" },
        { label: "退出", role: "quit" },
      ],
    });
  });

  // The first launch opens the settings once; later launches go straight to
  // the tray, so starting at login never puts a window on screen.
  loadStored()
    .then(({ firstRun }) => {
      if (firstRun) settingsCreated.set(true);
      loaded.set(true);
      setColorScheme(theme());
    })
    .catch(() => {
      settingsCreated.set(true);
      loaded.set(true);
    })
    .finally(() => {
      Application.launchAtLogin()
        .then(autostart.set)
        .catch(() => {});
      Notifications.requestPermission().catch(() => {});
    });

  // A second launch focuses the running app instead of starting another one.
  Application.on("reopen", showSettings);

  const allDisplays = displays();
  const primary = allDisplays.find((display) => display.primary) ?? allDisplays[0];

  return [
    <Window
      id="settings"
      title="久坐提醒设置"
      open={settingsCreated()}
      defaultSize={{ width: 380, height: 460 }}
      defaultPosition="center"
      frame="none"
      titleBar={{ style: "hidden", height: 40 }}
      resizable={false}
      minimizable={false}
      maximizable={false}
      taskbar={false}
      closeOnPress={false}
      closeOnEscape={false}
      onClosePress={hideSettings}
      onOpenChange={({ open }) => {
        if (!open) settingsCreated.set(false);
      }}
    >
      <SettingsView onClose={hideSettings} onTest={presentOverlay} />
    </Window>,
    <Window
      id="overlay"
      title="久坐提醒"
      kind="overlay"
      open={overlayCreated()}
      defaultSize={primary?.bounds.size ?? { width: 1920, height: 1080 }}
      defaultPosition={primary?.bounds.origin ?? { x: 0, y: 0 }}
      frame="none"
      level="aboveDock"
      pointerEvents="auto"
      transparent
      resizable={false}
      movable={false}
      minimizable={false}
      maximizable={false}
      closable={false}
      focusable={false}
      activate={false}
      taskbar={false}
      shadow={false}
      closeOnPress={false}
      closeOnEscape={false}
      onOpenChange={({ open }) => {
        if (!open) overlayCreated.set(false);
      }}
    >
      <OverlayView />
    </Window>,
  ];
}

mount(App);
