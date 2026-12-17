import {cache} from "react";

import type {Page} from "@/api/types/PageType";
import {PublicApiController} from "@/api/controllers/PublicController";
import type {IProduct} from "@/api/types/ProductTypes";
import type {IProductListParams} from "@/api/types/ProductTypes";
import type {LocaleEnum} from "@/i18n/routing";
import {catalogRequestParams} from "@/lib/catalogQuery";

export type CatalogPageData =
    | {status: "success"; page: Page<IProduct>}
    | {status: "out_of_range"}
    | {status: "transient_error"; error: unknown};

export async function loadCatalogPageData(request: IProductListParams): Promise<CatalogPageData> {
    try {
        const page = await PublicApiController.getCatalogProducts(request);
        const requestedPage = (request.page ?? 0) + 1;
        if (
            requestedPage > 1
            && (page.totalPages === 0 || requestedPage > page.totalPages)
        ) {
            return {status: "out_of_range"};
        }
        return {status: "success", page};
    } catch (error) {
        return {status: "transient_error", error};
    }
}

/** One request-scoped listing shared by metadata and the page; primitive arguments keep React.cache effective. */
export const loadCatalogListing = cache((locale: LocaleEnum, categoryCode: string | undefined, normalizedSearch: string) => (
    loadCatalogPageData(catalogRequestParams(locale, categoryCode, new URLSearchParams(normalizedSearch)))
));

/** Only a confirmed empty listing counts: a backend failure must never deindex a category. */
export function isConfirmedEmpty(data: CatalogPageData): boolean {
    return data.status === "success" && data.page.totalElements === 0;
}
