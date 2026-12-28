import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

import {
	POS_APP_ID,
	POS_BRAND_NAME,
	POS_BRAND_SHORT_NAME,
	getPosAppDisplayName,
	resolvePosBranding,
} from "../src/posapp/config/branding";

const readRepoFile = (path: string) =>
	readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");

const canonicalBrandingFiles = [
	"electron/main.js",
	"electron/renderer/offline.html",
	"electron/renderer/setup.html",
	"frontend/src/posapp/components/navbar/NavbarAppBar.vue",
	"frontend/src/posapp/components/reports/components/DashboardHeader.vue",
	"frontend/src/posapp/config/branding.ts",
	"posclick/config/desktop.py",
	"posclick/config/docs.py",
	"posclick/config/posclick.py",
	"posclick/fixtures/custom_field.json",
	"posclick/hooks.py",
	"posclick/posclick/page/pos/pos.js",
	"posclick/posclick/page/posapp/posapp.js",
	"posclick/posclick/workspace/pos_click/pos_click.json",
	"posclick/www/manifest.json",
	"posclick/www/offline.html",
];

describe("POS Click branding", () => {
	it("keeps the stable app identifier separate from the display brand", () => {
		expect(POS_APP_ID).toBe("posclick");
		expect(POS_BRAND_NAME).toBe("POS Click");
		expect(POS_BRAND_SHORT_NAME).toBe("POS Click");
	});

	it("uses the canonical name in installed-app displays", () => {
		expect(getPosAppDisplayName("posclick")).toBe("POS Click");
		expect(getPosAppDisplayName("erpnext")).toBe("erpnext");
	});

	it("allows explicitly enabled POS Profile branding without changing source constants", () => {
		expect(
			resolvePosBranding({
				posa_enable_custom_branding: 1,
				posa_brand_name: "My Store POS",
				posa_brand_short_name: "MSP",
				posa_brand_logo: "/files/my-store-logo.png",
			}),
		).toEqual({
			name: "My Store POS",
			shortName: "MSP",
			logo: "/files/my-store-logo.png",
		});
	});

	it("ignores custom values until custom branding is enabled", () => {
		expect(resolvePosBranding({ posa_brand_name: "Unapproved Brand" })).toEqual({
			name: "POS Click",
			shortName: "POS Click",
			logo: "",
		});
	});

	it("keeps canonical branding files free from the removed private brand", () => {
		for (const path of canonicalBrandingFiles) {
			expect(readRepoFile(path), path).not.toMatch(/RetailMind-POS|RetailMind Dashboard/);
		}
	});

	it("locks desktop, PWA, and Frappe identities to POS Click", () => {
		const packageConfig = JSON.parse(readRepoFile("package.json"));
		const manifest = JSON.parse(readRepoFile("posclick/www/manifest.json"));
		const hooks = readRepoFile("posclick/hooks.py");
		const dashboardHeader = readRepoFile(
			"frontend/src/posapp/components/reports/components/DashboardHeader.vue",
		);
		const fixtures = readRepoFile("posclick/fixtures/custom_field.json");
		const workspace = JSON.parse(
			readRepoFile(
				"posclick/posclick/workspace/pos_click/pos_click.json",
			),
		);

		expect(packageConfig.build.productName).toBe("POS Click Desktop");
		expect(packageConfig.build.win.artifactName).toBe(
			"POSClick-Setup-${version}.${ext}",
		);
		expect(manifest.name).toBe("POS Click");
		expect(hooks).toContain('app_title = "POS Click"');
		expect(dashboardHeader).toContain('__("POS Click Dashboard")');
		expect(fixtures).toContain('"label": "POS Click Settings"');
		expect(fixtures).not.toContain("RetailMind-POS");
		expect(workspace.label).toBe("POS Click");
		expect(workspace.title).toBe("POS Click");
	});
});
