import { expect, test } from "@playwright/test";

test("a shared link has a description and a picture that is served", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    /Italian or Chinese/,
  );

  const image = await page.locator('meta[property="og:image"]').getAttribute("content");
  if (!image) throw new Error("No og:image on the page");
  // The tag names the live site; fetch the same path from the build under test. A missing
  // file would still answer 200 with index.html, so check the type.
  const response = await request.get(new URL(image).pathname);
  expect(response.headers()["content-type"]).toBe("image/png");
});
