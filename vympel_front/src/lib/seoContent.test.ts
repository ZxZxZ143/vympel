import {describe, expect, it} from "vitest";

import {LocaleEnum} from "@/i18n/routing";
import {brandSeoContent, categorySeoContent, productSeoContent, staticSeoContent} from "./seoContent";

describe("localized SEO content", () => {
    it("provides complete distinct static metadata for every locale", () => {
        const pages = ["home", "about", "brands", "catalog", "delivery", "payment", "guarantee"] as const;
        for (const locale of [LocaleEnum.RU, LocaleEnum.KZ, LocaleEnum.EN]) {
            const titles = new Set<string>();
            const descriptions = new Set<string>();
            for (const page of pages) {
                const content = staticSeoContent(locale, page);
                expect(content.title).not.toBe("");
                expect(content.description).not.toBe("");
                titles.add(content.title);
                descriptions.add(content.description);
            }
            expect(titles.size).toBe(pages.length);
            expect(descriptions.size).toBe(pages.length);
        }
        expect(staticSeoContent(LocaleEnum.RU, "home").title)
            .toBe("Вымпел (Vympel) — официальный дистрибьютор премиальных часов");
        expect(staticSeoContent(LocaleEnum.KZ, "home").title)
            .toBe("Вымпел (Vympel) — премиум сағаттардың ресми дистрибьюторы");
        expect(staticSeoContent(LocaleEnum.RU, "home").description).toMatch(/^Вымпел \(Vympel\)/);
        expect(staticSeoContent(LocaleEnum.EN, "home").title)
            .toBe("Vympel — official distributor of premium watches");
        expect(staticSeoContent(LocaleEnum.EN, "home").description).not.toMatch(/[А-Яа-яӘәҒғҚқҢңӨөҰұҮүҺһІі]/);
        expect(staticSeoContent(LocaleEnum.KZ, "home").description).not.toBe(staticSeoContent(LocaleEnum.RU, "home").description);
    });

    it("uses trusted localized category and brand content", () => {
        expect(categorySeoContent(LocaleEnum.EN, "Wrist watches").title).toContain("Wrist watches");
        expect(brandSeoContent(LocaleEnum.RU, "ROMANSON", "Visible brand description")).toEqual({
            title: "ROMANSON — часы | Vympel",
            description: "Visible brand description",
        });
        expect(brandSeoContent(LocaleEnum.KZ, "ROMANSON", "Көрінетін бренд сипаттамасы").title)
            .toBe("ROMANSON — сағаттар | Vympel");
        expect(brandSeoContent(LocaleEnum.EN, "ROMANSON", "Visible brand description").title)
            .toBe("ROMANSON watches | Vympel");
    });

    it("builds product metadata from real fields without duplicate identity tokens", () => {
        const product = productSeoContent(LocaleEnum.EN, {
            name: "Romanson TM9A19MMW(BK)",
            model: "TM9A19MMW(BK)",
            brand: {name: "Romanson"},
            description: {
                shortText: "<p>Original <strong>men's watch</strong> &amp; warranty support.</p>",
            },
        });
        expect(product.title).toBe("Romanson TM9A19MMW(BK) — Vympel, Almaty");
        expect(product.description).toBe("Original men's watch & warranty support.");
        expect(product.description).not.toMatch(/[<>*_`]|\s{2,}/);
    });

    it("adds missing brand and model and shortens descriptions at a word boundary", () => {
        const product = productSeoContent(LocaleEnum.EN, {
            name: "Classic",
            model: "M-1",
            brand: {name: "Romanson"},
            description: {content: `[Collection](https://example.test) ${"reliable mechanical watch ".repeat(12)}final word`},
        });
        expect(product.title).toBe("Romanson M-1 Classic — Vympel, Almaty");
        expect(product.description.length).toBeLessThanOrEqual(160);
        expect(product.description).toMatch(/…$/);
        expect(product.description).not.toMatch(/mechanica…$/);
    });

    it("names the product category and the city in every locale", () => {
        const source = (category: string) => ({name: "Romanson TM 3238", brand: {name: "Romanson"},
            category: {name: category}, description: {content: "### Romanson TM 3238\n\nСтальной корпус."}});
        expect(productSeoContent(LocaleEnum.RU, source("Наручные часы"))).toEqual({
            title: "Наручные часы Romanson TM 3238 — Vympel, Алматы",
            description: "Наручные часы, магазин Vympel в Алматы. Стальной корпус.",
        });
        expect(productSeoContent(LocaleEnum.KZ, source("Қол сағаттар"))).toEqual({
            title: "Romanson TM 3238 — Қол сағаттар | Vympel, Алматы",
            description: "Қол сағаттар, Алматыдағы Vympel дүкені. Стальной корпус.",
        });
        expect(productSeoContent(LocaleEnum.EN, source("Wrist watches"))).toEqual({
            title: "Romanson TM 3238 — Wrist watches | Vympel, Almaty",
            description: "Wrist watches at the Vympel store in Almaty. Стальной корпус.",
        });
    });

    it("does not repeat a category already present in the product name", () => {
        expect(productSeoContent(LocaleEnum.RU, {name: "Настенные часы Rhythm CMG", category: {name: "Настенные часы"}}).title)
            .toBe("Настенные часы Rhythm CMG — Vympel, Алматы");
    });

    it("keeps a description that consists only of a heading", () => {
        expect(productSeoContent(LocaleEnum.RU, {name: "X", description: {content: "# Классика на каждый день"}}).description)
            .toBe("Классика на каждый день");
    });

    it("uses a truthful localized fallback only when product description is absent", () => {
        const product = productSeoContent(LocaleEnum.EN, {name: "Model One", model: "M-1", description: null});
        expect(product.title).toContain("Model One M-1");
        expect(product.description).toContain("Model One");
        expect(product.description).not.toMatch(/price|rating|stock/i);
    });
});
