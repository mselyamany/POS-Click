import { describe, expect, it } from "vitest";

import { buildVersionPayload, getEntryFileName } from "../build-manifest.js";

describe("build manifest helpers", () => {
	it("hashes every entry filename so deploys cannot reuse stale URLs", () => {
		expect(getEntryFileName({ name: "posclick" })).toBe("[name]-[hash].js");
		expect(getEntryFileName({ name: "loader" })).toBe("[name]-[hash].js");
		expect(getEntryFileName({ name: "offline/index" })).toBe(
			"[name]-[hash].js",
		);
	});

	it("publishes the actual hashed entry filenames from the rollup bundle", () => {
		const payload = buildVersionPayload("build-2000", {
			"loader-XYZ123.js": {
				type: "chunk",
				name: "loader",
				fileName: "loader-XYZ123.js",
			},
			"posclick-AAA999.js": {
				type: "chunk",
				name: "posclick",
				fileName: "posclick-AAA999.js",
			},
			"offline/index-AbCd1234.js": {
				type: "chunk",
				name: "offline/index",
				fileName: "offline/index-AbCd1234.js",
			},
			"style-Z9Z9.css": {
				type: "asset",
				name: "style.css",
				fileName: "style-Z9Z9.css",
				source: "body{}",
			},
			"materialdesignicons-webfont-ICONS.woff2": {
				type: "asset",
				name: "materialdesignicons-webfont.woff2",
				fileName: "materialdesignicons-webfont-ICONS.woff2",
				source: "font",
			},
			"roboto-latin-400-normal-TEXT.woff": {
				type: "asset",
				name: "roboto-latin-400-normal.woff",
				fileName: "roboto-latin-400-normal-TEXT.woff",
				source: "font",
			},
		});

		expect(payload).toEqual({
			version: "build-2000",
			assets: {
				loader: "/assets/posclick/dist/js/loader-XYZ123.js?v=build-2000",
				posclick:
					"/assets/posclick/dist/js/posclick-AAA999.js?v=build-2000",
				css: "/assets/posclick/dist/js/style-Z9Z9.css?v=build-2000",
				offlineIndex:
					"/assets/posclick/dist/js/offline/index-AbCd1234.js",
				fonts: [
					"/assets/posclick/dist/js/materialdesignicons-webfont-ICONS.woff2",
				],
			},
		});
		expect(payload.assets.fonts).not.toContain(
			"/assets/posclick/dist/js/roboto-latin-400-normal-TEXT.woff",
		);
	});

	it("falls back to legacy shell paths + cache-busts when bundle lookup fails", () => {
		const payload = buildVersionPayload("build with spaces", {});

		expect(payload.assets.loader).toBe(
			"/assets/posclick/dist/js/loader.js?v=build%20with%20spaces",
		);
		expect(payload.assets.posclick).toBe(
			"/assets/posclick/dist/js/posclick.js?v=build%20with%20spaces",
		);
		expect(payload.assets.css).toBe(
			"/assets/posclick/dist/js/posclick.css?v=build%20with%20spaces",
		);
		expect(payload.assets.fonts).toEqual([]);
	});
});
