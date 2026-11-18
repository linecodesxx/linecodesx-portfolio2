import { defineConfig } from "@playwright/test";

const viewports = [
	{ name: "chromium-320", width: 320, height: 568 },
	{ name: "chromium-390", width: 390, height: 844 },
	{ name: "chromium-768", width: 768, height: 1024 },
	{ name: "chromium-1024", width: 1024, height: 768 },
	{ name: "chromium-1440", width: 1440, height: 900 },
];

export default defineConfig({
	testDir: "./tests",
	outputDir: "test-results",
	fullyParallel: true,
	forbidOnly: Boolean(process.env.CI),
	retries: process.env.CI ? 2 : 0,
	workers: process.env.CI ? 1 : undefined,
	reporter: [["list"], ["html", { open: "never" }]],
	use: {
		baseURL: "http://127.0.0.1:4387",
		browserName: "chromium",
		deviceScaleFactor: 1,
		reducedMotion: "reduce",
		trace: "retain-on-failure",
		screenshot: "only-on-failure",
	},
	webServer: {
		command:
			"bun run dev --host 127.0.0.1 --port 4387 && trap 'bun run dev:stop' EXIT && trap 'exit' INT TERM && while :; do sleep 30; done",
		gracefulShutdown: { signal: "SIGTERM", timeout: 10_000 },
		url: "http://127.0.0.1:4387",
		reuseExistingServer: !process.env.CI,
		timeout: 120_000,
	},
	projects: viewports.map(({ name, width, height }) => ({
		name,
		use: { viewport: { width, height } },
	})),
});
