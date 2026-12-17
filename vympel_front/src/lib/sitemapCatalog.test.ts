import {describe, expect, it} from "vitest";

import {buildSitemap, fetchSitemapCatalog} from "./sitemapCatalog";

describe("storefront sitemap", () => {
    it("includes localized static, category, brand, and active product routes", () => {
        const urls = buildSitemap({
            categories: [{id: 10, code: "WATCH_WRIST", name: "Watches", parentId: null}],
            products: [
                {id: 41, name: "Active", price: 1, status: "ACTIVE", collection: {id: "1", name: "C"}},
                {id: 42, name: "Draft", price: 1, status: "DRAFT", collection: {id: "1", name: "C"}},
            ],
        }, new URL("https://shop.example.test"));
        const values = urls.map((entry) => entry.url);

        expect(values).toContain("https://shop.example.test/ru/catalog/WATCH_WRIST");
        expect(values).toContain("https://shop.example.test/kz/brands/romanson");
        expect(values).toContain("https://shop.example.test/en/product/41");
        expect(values).not.toContain("https://shop.example.test/en/product/42");
        expect(values.some((url) => url.includes("/crm"))).toBe(false);
    });

    it("links every localized entry to its hreflang alternates without duplicates", () => {
        const urls = buildSitemap({categories: [], products: [
            {id: 41, name: "Active", price: 1, status: "ACTIVE", collection: {id: "1", name: "C"}},
        ]}, new URL("https://shop.example.test"));
        const product = urls.find((entry) => entry.url === "https://shop.example.test/kz/product/41");

        expect(product?.alternates?.languages).toEqual({
            ru: "https://shop.example.test/ru/product/41",
            kk: "https://shop.example.test/kz/product/41",
            en: "https://shop.example.test/en/product/41",
            "x-default": "https://shop.example.test/ru/product/41",
        });
        expect(new Set(urls.map((entry) => entry.url)).size).toBe(urls.length);
        expect(urls.find((entry) => entry.url === "https://shop.example.test/ru")?.priority).toBe(1);
    });

    it("fails instead of emitting a partial successful sitemap when the backend is unavailable", async () => {
        const failingFetch = async () => { throw new Error("offline"); };
        await expect(fetchSitemapCatalog("https://api.example.test/api/public", failingFetch as typeof fetch))
            .rejects.toThrow(/unavailable/);
    });

    it("drops categories without products and fails when a total is unknown", async () => {
        const api = (totals: Record<string, unknown>) => (async (input: URL) => {
            if (input.pathname.endsWith("/category/all/ru")) {
                return Response.json(Object.keys(totals).map((code, id) => ({id, code, name: code, parentId: null})));
            }
            const code = input.searchParams.get("categoryCode");
            return Response.json(code ? {content: [], totalElements: totals[code]} : {content: [{id: 1}], totalPages: 1, totalElements: 1});
        }) as unknown as typeof fetch;
        const catalog = await fetchSitemapCatalog("https://api.example.test/api/public", api({WATCH_WRIST: 3, WATCH_KIDS: 0}));
        expect(catalog.categories.map((category) => category.code)).toEqual(["WATCH_WRIST"]);
        await expect(fetchSitemapCatalog("https://api.example.test/api/public", api({WATCH_WRIST: undefined})))
            .rejects.toThrow(/category total/);
    });

    it("requires the backend URL", async () => {
        await expect(fetchSitemapCatalog("", fetch)).rejects.toThrow(/required/);
    });
});
