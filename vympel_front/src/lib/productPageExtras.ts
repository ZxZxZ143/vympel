import {cache} from "react";

import {PublicApiController} from "@/api/controllers/PublicController";
import type {LocaleEnum} from "@/i18n/routing";

/** Reviews and CMS blocks do not depend on the product, so the route starts them before awaiting it. Never rejects. */
export const loadProductPageExtras = cache(async (productId: string, locale: LocaleEnum) => {
    const [reviewsResult, cmsPage] = await Promise.all([
        PublicApiController.getProductReviews({
            productId,
            lang: locale,
            page: 0,
            size: 15,
            sort: "newest",
        }).then((reviews) => ({
            reviews,
            loadError: false,
        })).catch((error) => {
            console.error(error);
            return {
                reviews: null,
                loadError: true,
            };
        }),
        PublicApiController.getCmsPage("product", locale).catch((error) => {
            console.error(error);
            return null;
        }),
    ]);
    return {reviewsResult, cmsPage};
});
