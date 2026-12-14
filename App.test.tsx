import { expect, open, test } from "nsh/test";

test("the test button shakes the reminder overlay", async () => {
  const app = await open("./App.tsx");
  await app.wait(500);
  expect(app.texts()).toContain("测试抖动");
  await app.press("测试抖动");
  await app.wait(300);
  expect(app.texts()).toContain("🧍");
});
