import HomePage from "@/screens/HomePage";
import {LocaleEnum, routing} from "@/i18n/routing";
import {getTranslations} from "next-intl/server";
import {hrefLangTag, publicSeoMetadata, requireCanonicalSiteUrl} from "@/lib/seo";
import {staticSeoContent} from "@/lib/seoContent";
import {isSiteIndexingEnabled} from "@/lib/siteIndexing";
import {buildHomeStructuredData, serializeJsonLd} from "@/lib/structuredData";

export const revalidate = 30;

type Props = {
    params: Promise<{
        locale: LocaleEnum;
    }>
}

export async function generateMetadata({params}: Props) {
    const {locale} = await params;
    if (!routing.locales.includes(locale)) return {};
    return publicSeoMetadata(locale, [], staticSeoContent(locale, "home"));
}

export default async function Home({params}: Props) {
    const {locale} = await params;
    const t = await getTranslations({locale: locale, namespace: "title"});
    const jsonLd = isSiteIndexingEnabled()
        ? serializeJsonLd(buildHomeStructuredData(requireCanonicalSiteUrl(), hrefLangTag(locale)))
        : null;

    return (
        <>
            {jsonLd ? <script type="application/ld+json" dangerouslySetInnerHTML={{__html: jsonLd}}/> : null}
            <HomePage
                titles={{
                    new: t("new"),
                    brands: t("brands"),
                    case: t("case"),
                    categories: t("categories"),
                    accessories: t("accessories"),
                    philosophy: t("philosophy"),
                    marketplaces: t("marketplaces"),
                }}
                locale={locale}
            />
        </>
    );
}
