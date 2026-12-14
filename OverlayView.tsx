import { Text, View, createMotion, effect, untracked } from "nsh";
import { Button } from "nsh/base";
import { intensity } from "./config";
import { hideOverlay, manualMode, shakeToken } from "./overlay";

/** The shake keyframes of the original CSS, in points. */
const SHAKE_X = [0, -9, 8, -7, 6, -4, 3, 0];
const SHAKE_Y = [0, 5, -6, 6, -4, 3, -2, 0];

export default function OverlayView() {
  const motion = createMotion();

  effect(() => {
    if (shakeToken() === 0) return;
    const amplitude = Math.min(untracked(() => intensity()) * 2.5, 40) / 9;
    // Runs on the UI thread: the overlay window itself stays still, only the
    // card moves, so Direct2D repaints the card's area and not the screen.
    motion
      .play({
        keyframes: {
          translateX: SHAKE_X.map((value) => value * amplitude),
          translateY: SHAKE_Y.map((value) => value * amplitude),
        },
        duration: 750,
        easing: "easeInOut",
      })
      .catch(() => {});
  });

  return (
    <View
      class="flex-1 items-center justify-center"
      style={{ backgroundColor: "rgba(10, 12, 16, 0.55)" }}
    >
      <View style={motion.style} class="items-center gap-2.5 rounded-[18px] bg-white px-11 py-8 shadow-2xl">
        <Text class="text-[64px] leading-none">🧍</Text>
        <Text class="text-[22px] font-semibold text-[#14161b]">该起身活动啦！</Text>
        <Text class="text-sm text-[#5f6368]">久坐伤身，起来走走吧</Text>
        <If when={manualMode()}>
          <Button
            onPress={hideOverlay}
            class="mt-3.5 rounded-full bg-[#14161b] px-5 py-2.5 active:bg-[#2a2f3a]"
          >
            <Text class="text-sm font-medium text-white">我知道了</Text>
          </Button>
        </If>
      </View>
    </View>
  );
}
