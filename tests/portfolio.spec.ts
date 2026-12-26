import { expect, test, type Page, type TestInfo } from "@playwright/test";

const mobileProjects = new Set(["chromium-320", "chromium-390", "chromium-768"]);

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
	await page.goto("/", { waitUntil: "domcontentloaded" });
	await page.waitForFunction(() => [...document.querySelectorAll('astro-island[client="load"]')].every((island) => !island.hasAttribute("ssr")));
	await stabilizeVisuals(page);
}

test("renders a stable full-page capture", async ({ page }, testInfo: TestInfo) => {
	await openPortfolio(page);
	for (const card of await page.locator(".project-card").all()) {
		await card.scrollIntoViewIfNeeded();
		await card.locator("img").evaluateAll(async (images) => {
			await Promise.all(images.map((element) => {
				const image = element as HTMLImageElement;
				image.loading = "eager";
				return image.decode();
			}));
		});
	}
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

test("hero offers direct Telegram contact and an optional draft", async ({ page }) => {
	await openPortfolio(page);
	const idea = page.getByLabel("Что хотите создать?", { exact: true });
	const contact = page.locator("#home").getByRole("link", { name: "Написать в Telegram", exact: true });
	await expect(contact).toBeVisible();
	await expect(contact).toHaveAttribute("href", "https://t.me/linecodesx");
	expect(await idea.evaluate((element) => (element as HTMLInputElement).required)).toBe(false);
	const description = "Хочу сайт для студии & онлайн-запись, услуги и контакты";
	await idea.fill(description);
	// Intercept the destination so this test never contacts Telegram.
	await page.context().route("https://t.me/**", (route) => route.fulfill({ contentType: "text/plain", body: "Draft preview" }));
	const popupPromise = page.waitForEvent("popup");
	await page.getByRole("button", { name: "Открыть черновик", exact: true }).click();
	const popup = await popupPromise;
	await popup.waitForLoadState("domcontentloaded");
	const url = new URL(popup.url());
	expect(url.origin + url.pathname).toBe("https://t.me/linecodesx");
	expect(url.searchParams.get("text")?.replace(/\r\n/g, "\n")).toBe(description);
	await expect(idea).toHaveValue(description);
	await popup.close();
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

	const mobileMenu = page.locator("nav").getByRole("link", { name: "Обо мне", exact: true });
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

test("about is visible before projects without duplicated CTA", async ({ page }) => {
    await openPortfolio(page);
    await expect(page.locator("#about .concept-copy")).toBeVisible();
    await expect(page.locator("#about .concept-links, #about .identity")).toHaveCount(0);
    expect(await page.locator("#about").evaluate(e => Boolean(e.compareDocumentPosition(document.getElementById("projects")!) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
});

test("technology orbit fits its column", async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) < 1024, "Desktop orbit");
    await openPortfolio(page);
    const icons = page.locator("#skills .orbit-tech");
    await expect(icons).toHaveCount(4);
    const bounds = await icons.evaluateAll(buttons => buttons.map(button => {
        const stage = button.closest(".orbit-stage")!.getBoundingClientRect();
        const icon = button.getBoundingClientRect();
        return icon.left >= stage.left - 1 && icon.right <= stage.right + 1 && icon.top >= stage.top - 1 && icon.bottom <= stage.bottom + 1;
    }));
    expect(bounds.every(Boolean)).toBe(true);
});

test("gallery pagination fits the card and selects the last screenshot", async ({ page }) => {
	await openPortfolio(page);
	const card = page.locator(".project-card").first();
	const pagination = card.locator('[aria-label="Выбор скриншота"]');
	await pagination.scrollIntoViewIfNeeded();
	const fits = await pagination.evaluate((element) => {
		const bounds = element.getBoundingClientRect();
		return [...element.querySelectorAll("button")].every((button) => {
			const rect = button.getBoundingClientRect();
			return rect.left >= bounds.left - 1 && rect.right <= bounds.right + 1;
		});
	});
	expect(fits).toBe(true);
	await pagination.getByRole("button").last().click();
	await expect(pagination.getByRole("button").last()).toHaveAttribute("aria-current", "true");
	const gallery = card.locator('[aria-label^="Скриншоты"]');
	await expect.poll(() => gallery.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
	await expect.poll(() => gallery.evaluate((element) => {
		const bounds = element.getBoundingClientRect();
		const image = element.querySelector("button:last-child")!.getBoundingClientRect();
		return image.left >= bounds.left - 1 && image.right <= bounds.right + 1;
	})).toBe(true);
});

test("GitHub projects include working local screenshots and correct links", async ({ page }) => {
	await openPortfolio(page);
	for (const name of ["Animaxia", "Moodie", "Somewhere"]) {
		const card = page.locator(".project-card").filter({ has: page.getByRole("heading", { name, exact: true }) });
		await expect(card).toHaveCount(1);
		await card.scrollIntoViewIfNeeded();
		await card.locator("img").evaluateAll(async (images) => {
			await Promise.all(images.map((image) => (image as HTMLImageElement).decode()));
		});
		const url = await card.getByRole("link").getAttribute("href");
		expect(url).toBe(name === "Animaxia" ? "https://animaxia-watch.ru" : `https://github.com/linecodesxx/linecodesxx#0${name === "Moodie" ? 2 : 3}--${name.toLowerCase()}`);
	}
});

test("screenshots preserve their native proportions and phone screens stay large", async ({ page }) => {
	await openPortfolio(page);
	const screenshots = await page.locator('.project-card [aria-label^="Скриншоты"] img').evaluateAll(async (elements) => {
		return Promise.all(elements.map(async (element) => {
			const image = element as HTMLImageElement;
			image.loading = "eager";
			await image.decode();
			const bounds = image.getBoundingClientRect();
			const button = image.parentElement!.getBoundingClientRect();
			return {
				source: image.getAttribute("src"),
				ratio: bounds.width / bounds.height,
				nativeRatio: image.naturalWidth / image.naturalHeight,
				height: bounds.height,
				inside: Math.abs(button.width - bounds.width) < 1 && Math.abs(button.height - bounds.height) < 1,
			};
		}));
	});
	for (const screenshot of screenshots) {
		expect(Math.abs(screenshot.ratio - screenshot.nativeRatio), screenshot.source ?? "Screenshot proportions").toBeLessThan(0.01);
		expect(screenshot.inside).toBe(true);
		if (screenshot.nativeRatio < 0.75) expect(screenshot.height).toBeGreaterThanOrEqual(280);
	}
});

test("phone screenshots that fit are centered together without clipping", async ({ page }) => {
	test.skip((page.viewportSize()?.width ?? 0) < 1440, "Wide gallery regression");
	await page.setViewportSize({ width: 2026, height: 1000 });
	await openPortfolio(page);
	const gallery = page.locator('.project-card').filter({ has: page.getByRole('heading', { name: 'Moodie', exact: true }) }).locator('[aria-label^="Скриншоты"]');
	await gallery.scrollIntoViewIfNeeded();
	const layout = await gallery.evaluate((element) => {
		const viewport = element.getBoundingClientRect();
		const screens = [...element.querySelectorAll('button')].map((button) => button.getBoundingClientRect());
		return {
			overflow: element.scrollWidth - element.clientWidth,
			inside: screens.every((screen) => screen.left >= viewport.left - 1 && screen.right <= viewport.right + 1),
			centerOffset: Math.abs((screens[0].left + screens[screens.length - 1].right) / 2 - (viewport.left + viewport.right) / 2),
		};
	});
	expect(layout.overflow).toBeLessThanOrEqual(1);
	expect(layout.inside).toBe(true);
	expect(layout.centerOffset).toBeLessThan(1);
});

test("project marker aligns with the active project label", async ({ page }) => {
	test.skip((page.viewportSize()?.width ?? 0) < 1024, "Desktop project indicator");
	await openPortfolio(page);
	for (const index of [3, 5]) {
		await page.locator(".project-card").nth(index).evaluate((card) => window.scrollTo(0, window.scrollY + card.getBoundingClientRect().top - 100));
		await expect.poll(() => page.locator("#projects aside").evaluate((sidebar, index) => {
			const marker = sidebar.children[1].getBoundingClientRect();
			const label = sidebar.querySelectorAll("[data-project-label]")[index].getBoundingClientRect();
			return Math.abs(marker.top - label.top);
		}, index)).toBeLessThan(2);
		await expect.poll(() => page.locator("#projects aside").evaluate((sidebar, index) => {
			const panel = sidebar.parentElement!.getBoundingClientRect();
			const label = sidebar.querySelectorAll("[data-project-label]")[index].getBoundingClientRect();
			return label.top >= panel.top - 1 && label.bottom <= panel.bottom + 1;
		}, index)).toBe(true);
	}
});

test("skill tags navigate to a project using that technology", async ({ page }) => {
	await openPortfolio(page);
	await page.locator("#skills").scrollIntoViewIfNeeded();
	if ((page.viewportSize()?.width ?? 0) < 768) await page.locator('#skills summary').click();
	const links = page.locator('#skills a.skill-link');
	expect(await links.count()).toBeGreaterThan(12);
	const destinations = await links.evaluateAll(elements => elements.map(element => element.getAttribute('href')!));
	for (const destination of new Set(destinations)) await expect(page.locator(destination)).toHaveCount(1);
	await page.locator('#skills').getByRole('link', { name: 'SwiftUI', exact: true }).click();
	await expect(page).toHaveURL(/#project-4$/);
	await expect(page.locator('#project-4')).toBeInViewport();
	await expect(page.locator('#project-4').getByRole('heading', { name: 'Moodie', exact: true })).toBeVisible();
});

test("orbit is static in reduced motion mode", async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) < 1024, "Desktop orbit");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openPortfolio(page);
    expect(await page.locator("#skills .orbit-ring").evaluate(e => {
        const style=getComputedStyle(e);
        return matchMedia("(prefers-reduced-motion: reduce)").matches && (style.animationName==="none" || style.animationPlayState==="paused");
    })).toBe(true);
});

test("pinned sidebar and last project finish at the same bottom edge", async ({ page }) => {
	test.skip((page.viewportSize()?.width ?? 0) < 1024, 'Desktop pinned list');
	await openPortfolio(page);
	await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
	await expect.poll(() => page.locator('#projects').evaluate(section => {
		const sidebar = section.querySelector('aside')!.parentElement!.getBoundingClientRect();
		const cards = section.querySelectorAll('.project-card');
		const lastCard = cards[cards.length - 1].getBoundingClientRect();
		return Math.abs(sidebar.bottom - lastCard.bottom);
	})).toBeLessThan(2);
});

test("hero keeps rotating services and technologies collapse on phones", async ({ page }) => {
    await openPortfolio(page);
    await expect(page.locator("#home .hero-rotator-track > span")).toHaveText(["сайтов", "приложений", "сервисов", "сайтов"]);
    await expect(page.getByText("developer.ts", { exact: true })).toHaveCount(0);
    const disclosure = page.locator("#skills details");
    await expect(disclosure).toHaveCount(1);
    await expect(page.locator("#skills .skill-group")).toHaveCount(4);
    await expect(page.locator("#skills").getByText("Rust", { exact: true })).toHaveCount(0);
    if ((page.viewportSize()?.width ?? 0) < 768) {
        await expect(disclosure).not.toHaveAttribute("open", "");
        await disclosure.locator("summary").click();
        await expect(disclosure).toHaveAttribute("open", "");
        await expect(disclosure.locator(".skill-group").first()).toBeVisible();
        await disclosure.locator("summary").click();
        await expect(disclosure.locator(".skill-group").first()).toBeHidden();
    } else {
        await expect(disclosure).toHaveAttribute("open", "");
        await expect(disclosure.locator("summary")).toBeHidden();
    }
});

test("FAQ changes selected answer without shifting contacts", async ({page}) => {
    await openPortfolio(page);
    const measure = () => page.evaluate(() => ({
        faq: document.getElementById("faq")!.offsetHeight,
        contact: document.getElementById("contact")!.getBoundingClientRect().top + scrollY,
    }));
    const baseline = await measure();
    for(let i=0;i<6;i++) {
        await page.locator(".faq-choice").nth(i).click();
        await expect(page.locator(`#faq-answer-${i}`)).toBeVisible();
        const current = await measure();
        expect(Math.abs(current.faq-baseline.faq)).toBeLessThan(1);
        expect(Math.abs(current.contact-baseline.contact)).toBeLessThan(2);
    }
});

test("phone shell is full bleed while project cards retain their shape", async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) >= 768, "Phone-specific layout");
    await openPortfolio(page);
    const geometry = await page.evaluate(() => {
        const selectors = ["nav", "#home .hero-layout", "#about", "#projects", "#skills", "#faq", "#contact"];
        return {
            width: document.documentElement.clientWidth,
            sections: selectors.map(selector => {
                const element = document.querySelector(selector)!;
                const rect = element.getBoundingClientRect();
                return { selector, left: rect.left, right: rect.right, radius: getComputedStyle(element).borderTopLeftRadius };
            }),
            card: (() => {
                const element = document.querySelector(".project-card")!;
                const rect = element.getBoundingClientRect();
                return { left: rect.left, right: rect.right, radius: parseFloat(getComputedStyle(element).borderTopLeftRadius) };
            })(),
        };
    });
    for (const section of geometry.sections) {
        expect(section.left, section.selector).toBeCloseTo(0, 0);
        expect(section.right, section.selector).toBeCloseTo(geometry.width, 0);
    }
    for (const section of geometry.sections.filter(s => ["nav", "#home .hero-layout", "#contact"].includes(s.selector))) {
        expect(section.radius, section.selector).toBe("0px");
    }
    expect(geometry.card.left).toBeGreaterThan(0);
    expect(geometry.card.right).toBeLessThan(geometry.width);
    expect(geometry.card.radius).toBeGreaterThan(0);
    await page.getByRole("button", { name: "Открыть меню" }).click();
    const menu = page.locator("#mobile-menu");
    await expect(menu).toBeVisible();
    const menuRect = await menu.boundingBox();
    expect(menuRect?.x).toBeCloseTo(0, 0);
    expect(menuRect?.width).toBeCloseTo(geometry.width, 0);
    await expect(menu).toHaveCSS("border-top-left-radius", "0px");
});

test("Little Doctor is presented as two demo versions", async ({ page }) => {
    await openPortfolio(page);
    const card = page.locator("#project-6");
    await expect(card).toContainText("макеты");
    await expect(card).toContainText("Версия для слабовидящих");
    await expect(card).toContainText("демонстрационные");
    await expect(card.getByRole("link", { name: "Версия 1", exact: true })).toHaveAttribute("href", "https://little-doctor-preview.vercel.app/");
    await expect(card.getByRole("link", { name: "Версия 2", exact: true })).toHaveAttribute("href", "https://little-doctor-preview.vercel.app/instagram/");
    await expect(card).not.toContainText(/instagram|инстаграм/i);
    await expect(page.locator("#about")).toContainText("Использую ИИ как партнёра");
});
