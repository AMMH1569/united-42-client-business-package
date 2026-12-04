import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }, testInfo) => {
  if (testInfo.title === "age gate enforces an 18+ decision and remembers consent") return;
  await page.addInitScript(() => {
    localStorage.setItem(
      "united42-age-consent-until",
      String(Date.now() + 30 * 24 * 60 * 60 * 1000),
    );
  });
});

test("age gate enforces an 18+ decision and remembers consent", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.removeItem("united42-age-consent-until"));
  await page.reload();
  const ageDialog = page.getByRole("dialog");
  await expect(ageDialog.getByRole("heading", { name: "Are you 18 or older?" })).toBeVisible();
  await ageDialog.getByRole("button", { name: "No" }).click();
  await expect(ageDialog).toContainText("only available to people aged 18 or older");

  await page.reload();
  await page.getByRole("dialog").getByRole("button", { name: "Yes" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  const consentExpiry = await page.evaluate(() =>
    Number(localStorage.getItem("united42-age-consent-until")),
  );
  expect(consentExpiry).toBeGreaterThan(Date.now());
  expect(consentExpiry).toBeLessThanOrEqual(Date.now() + 30 * 24 * 60 * 60 * 1000 + 2_000);

  await page.reload();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("desktop header navigation covers the main public routes", async ({ page }) => {
  const routes = [
    { label: "UNITED 42", href: "/" },
    { label: "Shop", href: "/shop" },
    { label: "Brands", href: "/brands" },
    { label: "Categories", href: "/categories" },
    { label: "Promotions", href: "/promotions" },
    { label: "Wholesale", href: "/wholesale" },
    { label: "Journal", href: "/articles" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ];

  await page.goto("/");
  await page.waitForTimeout(1_500);

  for (const route of routes) {
    await expect(
      page.getByRole("link", { name: route.label, exact: true }).first(),
    ).toHaveAttribute("href", route.href);
  }

  await page.getByRole("link", { name: "Shop", exact: true }).first().click();
  await expect(page).toHaveURL(/\/shop$/);
  await page.getByRole("link", { name: "UNITED 42", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
});

test("promotions route shows content, an empty state, or a retryable error", async ({ page }) => {
  const response = await page.goto("/promotions");
  expect(response?.status() ?? 500).toBeLessThan(500);
  await expect(
    page.getByRole("heading", { name: /Exclusive Offers|Promotions couldn’t be loaded/ }),
  ).toBeVisible();
  const emptyState = page.getByText("No active promotions right now");
  if (await emptyState.isVisible().catch(() => false)) {
    await expect(emptyState).toBeVisible();
  } else if (
    await page
      .getByRole("button", { name: "Retry" })
      .isVisible()
      .catch(() => false)
  ) {
    await expect(page.getByRole("button", { name: "Retry" })).toBeVisible();
  } else {
    await expect(page.getByRole("heading", { name: "Exclusive Offers" })).toBeVisible();
  }
});

test("category cards navigate to category detail routes", async ({ page }) => {
  await page.goto("/categories");
  const otherSpirits = page.getByRole("link", { name: /Other Spirits/ }).first();
  await expect(otherSpirits).toHaveAttribute("href", "/categories/spirits-others");
  await otherSpirits.click();
  await expect(page).toHaveURL(/\/categories\/spirits-others$/);
  await expect(page.getByRole("heading", { name: "Other Spirits" })).toBeVisible();
});

test("unpriced products show a Viber contact instead of cart actions", async ({ page }) => {
  await page.goto("/shop?q=Clase%20Azul");
  const card = page.locator("div.group.relative").filter({ hasText: "Price on request" }).first();
  if (!(await card.count()))
    test.skip(true, "No unpriced product is present in the current catalog.");

  await expect(card.getByText("Price on request")).toBeVisible();
  await expect(card.getByRole("link", { name: "Ask on Viber" })).toHaveAttribute(
    "href",
    "viber://chat?number=%2B9595092762",
  );
  await expect(card.getByRole("button", { name: /ADD TO CART|BUY NOW/i })).toHaveCount(0);

  const productPath = await card.locator('a[href^="/products/"]').first().getAttribute("href");
  if (!productPath) throw new Error("Unpriced product has no detail page link.");
  await page.goto(productPath);
  const productDetails = page.locator("main");
  await expect(productDetails.getByText("Price on request").first()).toBeVisible();
  await expect(productDetails.getByRole("link", { name: "Ask on Viber" }).first()).toHaveAttribute(
    "href",
    "viber://chat?number=%2B9595092762",
  );
  await expect(productDetails.getByRole("button", { name: "Add to Cart" })).toHaveCount(0);
});

test("catalog search, category, brand, sorting, and quick filters work", async ({ page }) => {
  await page.goto("/shop");
  await expect(page.getByRole("heading", { name: "The Catalog", exact: true })).toBeVisible();
  await expect(page.locator('a[href^="/products/"]').first()).toBeVisible();
  await page.waitForTimeout(3_000);

  const search = page.getByPlaceholder("Search name, SKU, keywords...");
  await search.fill("Bacardi");
  await expect(search).toHaveValue("Bacardi");
  await search.press("Enter");
  await expect(page).toHaveURL(/[?&]q=Bacardi(?:&|$)/);

  await search.fill("Bac");
  await search.press("Enter");
  await expect(page).toHaveURL(/[?&]q=Bac(?:&|$)/);

  await search.fill("");
  await search.press("Enter");
  await expect(page).not.toHaveURL(/[?&]q=/);

  const sort = page.locator('select[aria-label="Sort products"]');
  for (const option of ["price_low", "price_high", "newest"]) {
    await sort.selectOption(option);
    await expect(page).toHaveURL(new RegExp(`[?&]sort=${option}(?:&|$)`));
    await expect(sort).toHaveValue(option);
  }

  const filters = page.getByRole("combobox");
  await filters.nth(1).click();
  await page.getByRole("option").nth(1).click();
  await expect(page).toHaveURL(/[?&]category=/);

  await filters.nth(2).click();
  await page.getByRole("option").nth(1).click();
  await expect(page).toHaveURL(/[?&]brand=/);

  const featured = page.getByRole("checkbox").first();
  await featured.click();
  await expect(featured).toHaveAttribute("aria-checked", "true");
  await expect(page).toHaveURL(/[?&]featured=true/);
});

test("catalog pagination advances to the next page", async ({ page }) => {
  await page.goto("/shop");
  await expect(page.locator('a[href^="/products/"]').first()).toBeVisible();
  await page.waitForTimeout(3_000);

  await page.getByRole("button", { name: "2", exact: true }).click();
  await expect(page).toHaveURL(/[?&]page=2(?:&|$)/);
});

test("price range exposes and adjusts minimum and maximum handles", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/shop");
  await expect(page.getByRole("heading", { name: "The Catalog", exact: true })).toBeVisible();
  await expect(page.locator('a[href^="/products/"]').first()).toBeVisible();
  await page.waitForTimeout(1_500);

  const handles = page.getByRole("slider", { name: /Price/ });
  await expect(handles).toHaveCount(2);
  await expect(handles.nth(1)).toBeVisible();
  await expect(handles.nth(0)).toHaveAttribute("aria-valuenow", "0");
  await expect(handles.nth(1)).toHaveAttribute("aria-valuenow", "7000000");
  const slider = await handles.first().locator("..").boundingBox();
  if (!slider) throw new Error("Price slider is not laid out.");
  await page.mouse.click(slider.x + slider.width * 0.9, slider.y + slider.height / 2);
  await expect(page).toHaveURL(/[?&]max=6300000(?:&|$)/);
  await expect(handles.nth(1)).toHaveAttribute("aria-valuenow", "6300000");
});

test("mobile menu, mobile search, and filter drawer work at 390px", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.waitForTimeout(1_500);

  await page.getByRole("button", { name: "Open menu" }).click();
  const mobileSearch = page.getByPlaceholder("Search collection...");
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(mobileSearch).toBeVisible();
  await mobileSearch.fill("Bacardi");
  await mobileSearch.press("Enter");
  await expect(page).toHaveURL(/\/shop\?q=Bacardi/);
  await expect(page.locator('a[href^="/products/"]').first()).toBeVisible();

  await page.goto("/");
  await page.waitForTimeout(1_500);
  await page.getByRole("button", { name: "Open menu" }).click();
  const mobileMenu = page.getByRole("dialog");
  await expect(mobileMenu).toBeVisible();
  await mobileMenu.getByRole("link", { name: "Shop", exact: true }).click();
  await expect(page).toHaveURL(/\/shop$/);
  await expect(page.getByPlaceholder("Search collection...")).toBeHidden();

  await page.getByRole("button", { name: "Filters" }).click();
  await expect(page.getByRole("heading", { name: "Refine Search" })).toBeVisible();
  await expect(page.getByRole("checkbox")).toHaveCount(3);

  const dimensions = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.width);
});

test("product quantity and wholesale minimum update without adding to cart", async ({ page }) => {
  await page.goto("/products/royal-salute-25-year-old-small-batch-40-700ml");
  await expect(page.locator("main h1").first()).toBeVisible();
  await page.waitForTimeout(1_500);

  const plus = page.locator("main").getByRole("button", { name: "+", exact: true });
  const minus = page.locator("main").getByRole("button", { name: "-", exact: true });
  const quantity = plus.locator("..");

  await expect(quantity).toContainText("1");
  await plus.click();
  await expect(quantity).toContainText("2");
  await minus.click();
  await expect(quantity).toContainText("1");

  await page.getByRole("button", { name: "Wholesale", exact: true }).click();
  const minimumLabel = page.getByText(/Minimum \d+ units/);
  await expect(minimumLabel).toBeVisible();
  const minimum = Number((await minimumLabel.innerText()).match(/\d+/)?.[0]);
  expect(Number.isFinite(minimum)).toBe(true);
  await expect(quantity).toContainText(String(minimum));
  await expect(minus).toBeDisabled();
});

test("out-of-stock products disable add to cart", async ({ page }) => {
  await page.goto("/shop?availability=out_of_stock");
  const product = page.locator('a[href^="/products/"]').first();
  await expect(product).toBeVisible();
  const productPath = await product.getAttribute("href");
  if (!productPath) throw new Error("The out-of-stock product card has no product URL.");

  await page.goto(productPath);
  await expect(page.locator("main h1").first()).toBeVisible();
  await expect(
    page.locator("main").getByRole("button", { name: "Add to Cart", exact: true }).first(),
  ).toBeDisabled();
});

test("product image gallery advances and returns", async ({ page }) => {
  await page.goto("/products/royal-salute-25-year-old-small-batch-40-700ml");
  await expect(page.locator("main h1").first()).toBeVisible();
  await page.waitForTimeout(1_500);

  const thumbnails = page.locator('main button:has(img[alt^="Thumbnail"])');
  const thumbnailCount = await thumbnails.count();
  test.skip(thumbnailCount < 2, "Selected product has fewer than two gallery images.");
  const activeThumbnailIndex = async () => {
    const active = await thumbnails.evaluateAll((elements) =>
      elements.findIndex((element) => element.getAttribute("aria-pressed") === "true"),
    );
    return active;
  };
  const originalIndex = await activeThumbnailIndex();
  expect(originalIndex).toBeGreaterThanOrEqual(0);
  const next = page.getByRole("button", { name: "Next image" });
  const previous = page.getByRole("button", { name: "Previous image" });

  await thumbnails.nth(1).click();
  await expect.poll(activeThumbnailIndex).toBe(1);
  await next.hover();
  await next.click();
  await expect.poll(activeThumbnailIndex).toBe((1 + 1) % thumbnailCount);
  await previous.hover();
  await previous.click();
  await expect.poll(activeThumbnailIndex).toBe(1);
});

test("full-size product image opens a dialog", async ({ page }) => {
  await page.goto("/products/royal-salute-25-year-old-small-batch-40-700ml");
  await expect(page.locator("main h1").first()).toBeVisible();
  await page.waitForTimeout(1_500);
  const gallery = page.locator("main .group.relative").first();
  await gallery.hover();
  await gallery.getByRole("button", { name: "View image full size" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("cart and checkout redirect unauthenticated visitors without placing an order", async ({
  page,
}) => {
  await page.goto("/cart");
  await expect(page).toHaveURL(/\/auth\?redirect=%2Fcart/);

  await page.goto("/checkout");
  await expect(page).toHaveURL(/\/auth\?redirect=%2Fcheckout/);
});

test("dedicated customer checkout reaches payment selection without submitting an order", async ({
  page,
}) => {
  test.skip(
    !process.env.SMOKE_STORAGE_STATE,
    "Requires a dedicated customer state with a pre-seeded test cart; never submit an order.",
  );
  await page.goto("/checkout");
  await expect(page.getByRole("heading", { name: "Checkout" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Customer Information" })).toBeVisible();

  await page.getByRole("button", { name: /Continue to Delivery/ }).click();
  await expect(page.getByRole("heading", { name: "Delivery Address" })).toBeVisible();
  await page.getByRole("button", { name: /Continue to Location/ }).click();
  await expect(page.getByRole("heading", { name: "Precise Location" })).toBeVisible();
  await page.getByRole("button", { name: /Continue to Payment/ }).click();
  await expect(page.getByRole("heading", { name: "Payment Method" })).toBeVisible();

  await expect(page.getByText("KBZ Pay", { exact: true })).toBeVisible();
  const bankTransfer = page.getByText("Bank Transfer", { exact: true });
  await bankTransfer.click();
  await expect(bankTransfer.locator("xpath=../..")).toHaveClass(/border-accent/);
});

test("home and catalog have no uncaught browser errors or broken image responses", async ({
  page,
}) => {
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];
  const brokenImages: string[] = [];
  const failedApiRequests: string[] = [];
  const serverErrors: string[] = [];

  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  page.on("requestfailed", (request) => {
    if (
      (request.resourceType() === "xhr" || request.resourceType() === "fetch") &&
      request.failure()?.errorText !== "net::ERR_ABORTED"
    ) {
      failedApiRequests.push(`${request.method()} ${request.url()}`);
    }
  });
  page.on("response", (response) => {
    if (response.status() >= 400 && response.request().resourceType() === "image") {
      brokenImages.push(`${response.status()} ${response.url()}`);
    }
    if (response.status() >= 500) {
      serverErrors.push(`${response.status()} ${response.url()}`);
    }
  });

  await page.goto("/");
  await expect(page.getByRole("heading", { name: /UNITED 42/ }).first()).toBeVisible();
  await page.goto("/shop");
  await expect(page.getByRole("heading", { name: "The Catalog", exact: true })).toBeVisible();

  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
  expect(brokenImages).toEqual([]);
  expect(failedApiRequests).toEqual([]);
  expect(serverErrors).toEqual([]);
});
