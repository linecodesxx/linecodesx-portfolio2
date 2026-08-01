import { expect, test, type Page, type TestInfo } from "@playwright/test";

const mobileProjects = new Set(["chromium-320", "chromium-390"]);

async function stabilizeVisuals(page: Page) {
	await page.addStyleTag({
		content: `
			*, *::before, *::after {
				animation-delay: 0s !important;
				animation-duration: 0s !important;
				caret-color: transparent !important;
				transition-delay: 0s !important;
				transition-duration: 0s !important;
			}
		`,
	});

	await page.evaluate(async () => {
		await Promise.race([
			document.fonts.ready,
			new Promise((resolve) => window.setTimeout(resolve, 3_000)),
		]);
	});

	await page.waitForFunction(
		() =>
			Array.from(document.images)
				.filter((image) => image.loading !== "lazy")
				.every((image) => image.complete),
		undefined,
		{ timeout: 5_000 },
	);
}

async function openPortfolio(page: Page) {
	await page.goto("/", { waitUntil: "networkidle" });
	await stabilizeVisuals(page);
}

test("renders a stable full-page capture", async ({ page }, testInfo: TestInfo) => {
	await openPortfolio(page);
	await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
	await page.waitForTimeout(500);
	await page.evaluate(() => window.scrollTo(0, 0));
	await page.screenshot({
		path: testInfo.outputPath(`${testInfo.project.name}-full-page.png`),
		fullPage: true,
		animations: "disabled",
	});
});

test("does not overflow the viewport", async ({ page }) => {
	await openPortfolio(page);

	const overflow = await page.evaluate(() => ({
		documentWidth: document.documentElement.scrollWidth,
		viewportWidth: document.documentElement.clientWidth,
	}));

	expect(
		overflow.documentWidth,
		`Document width ${overflow.documentWidth}px exceeds viewport ${overflow.viewportWidth}px`,
	).toBeLessThanOrEqual(overflow.viewportWidth);
});

test("navigation anchors resolve to sections", async ({ page }) => {
	await openPortfolio(page);

	const anchorTargets = await page.locator('nav a[href^="#"]').evaluateAll((anchors) =>
		Array.from(new Set(anchors.map((anchor) => anchor.getAttribute("href"))))
			.filter((href): href is string => Boolean(href)),
	);

	for (const target of anchorTargets) {
		await expect(page.locator(target), `Missing section for ${target}`).toHaveCount(1);
	}
});

test("mobile menu opens and closes after navigation", async ({ page }, testInfo) => {
	test.skip(!mobileProjects.has(testInfo.project.name), "Mobile navigation scenario");
	await openPortfolio(page);

	const toggle = page.locator("nav button").first();
	await toggle.click();

	const mobileMenu = page.locator("nav").getByRole("link", { name: "about", exact: true });
	await expect(mobileMenu).toBeVisible();
	await mobileMenu.click();
	await expect(mobileMenu).toBeHidden();
	await expect(page).toHaveURL(/#about$/);
});

test("project modal closes with Escape and restores scrolling", async ({ page }) => {
	await openPortfolio(page);

	const firstProjectImage = page.locator(".project-card button").first();
	await firstProjectImage.scrollIntoViewIfNeeded();
	await firstProjectImage.click();

	const modalImage = page.getByAltText("Project image 1");
	await expect(modalImage).toBeVisible();
	await expect(page.locator("body")).toHaveCSS("overflow", "hidden");

	await page.keyboard.press("Escape");
	await expect(modalImage).toBeHidden();
	await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
});
