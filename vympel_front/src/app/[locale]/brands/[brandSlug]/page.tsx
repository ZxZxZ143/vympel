import BrandPage from "@/screens/BrandPage";
import {LocaleEnum} from "@/i18n/routing";
import {getBrandPageData} from "@/config/brandPages";
import {notFound} from "next/navigation";
import {BrandFilterUnavailableError, loadBrandProducts} from "@/lib/brandPageData";
import {publicSeoMetadata} from "@/lib/seo";
import {brandSeoContent} from "@/lib/seoContent";

// Page one only: ?page=N is rewritten to ./listing, because reading searchParams here would disable caching.
export const revalidate = 30;

export function generateStaticParams() {
    return []; // The API is not reachable during the image build: cache each brand on its first request.
}

type Props = {
    params: Promise<{
        locale: LocaleEnum;
        brandSlug: string;
    }>;
};

export async function generateMetadata({params}: Props) {
    const {locale, brandSlug} = await params;
    const brand = getBrandPageData(brandSlug, locale);
    if (!brand) return {robots: {index: false, follow: false}};
    const {result} = await loadBrandProducts(locale, brand.slug, 1);
    return publicSeoMetadata(locale, ["brands", brand.slug], brandSeoContent(locale, brand.displayName, brand.description), {
        indexable: result.status === "success",
    });
}

export default async function Page({params}: Props) {
    const {locale, brandSlug} = await params;
    const brand = getBrandPageData(brandSlug, locale);

    if (!brand) {
        notFound();
    }

    const productsData = await loadBrandProducts(locale, brand.slug, 1);
    if (productsData.result.status === "transient_error") {
        // Throwing keeps the last good cached page; returning would cache the error state.
        if (!(productsData.result.error instanceof BrandFilterUnavailableError)) throw productsData.result.error;
        console.error(productsData.result.error);
    }
    return <BrandPage locale={locale} brandSlug={brand.slug} initialBrand={brand} productsData={productsData}/>;
}
