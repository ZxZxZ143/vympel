import createNextIntlPlugin from "next-intl/plugin";
import {buildSecurityHeaders} from "./security-headers.mjs";
import {readSiteIndexingPolicy} from "./site-indexing.mjs";

const withNextIntl = createNextIntlPlugin();

function mediaRemotePatterns() {
    const localDevelopmentPatterns = process.env.NEXT_PUBLIC_APP_ENV === "local"
        ? [{protocol: "http", hostname: "localhost", port: "9000", pathname: "/**"}]
        : [];
    const configured = (process.env.NEXT_PUBLIC_MEDIA_ORIGINS ?? "")
        .split(",")
        .flatMap((value) => {
            try {
                const url = new URL(value.trim());
                if (url.protocol !== "https:" && url.protocol !== "http:") return [];
                return [{
                    protocol: url.protocol.slice(0, -1),
                    hostname: url.hostname,
                    port: url.port,
                    pathname: "/**",
                }];
            } catch {
                return [];
            }
        });
    return [
        ...localDevelopmentPatterns,
        ...configured,
    ];
}

const nextConfig = {
    output: "standalone",
    poweredByHeader: false,
    // Upper age of any cached page: after an hour without visitors it is rebuilt before it is served.
    expireTime: 3600,
    async rewrites() {
        return {
            afterFiles: [
                // Cached page one lives at /brands/{slug}; only requests with pagination need per-request rendering.
                ...["page", "size"].map((key) => ({
                    source: "/:locale(ru|kz|en)/brands/:brandSlug",
                    has: [{type: "query", key}],
                    destination: "/:locale/brands/:brandSlug/listing",
                })),
                // Unknown root files (/llms.txt) skip the locale proxy; give them the localized 404 page.
                {source: "/:file([^/]+\\.[^/]+)", destination: "/ru/:file"},
            ],
        };
    },
    async headers() {
        const indexingPolicy = readSiteIndexingPolicy();
        const headers = buildSecurityHeaders();
        if (!indexingPolicy.enabled) {
            headers.push({key: "X-Robots-Tag", value: "noindex, nofollow"});
        }
        return [
            {source: "/:path*", headers},
            {source: "/image-variants/v1/:path*", headers: [{key: "Cache-Control", value: "public, max-age=31536000, immutable"}]},
        ];
    },
    webpack(config) {
        config.module.rules.push({
            test: /\.svg$/i,
            issuer: /\.[jt]sx?$/,
            use: ["@svgr/webpack"],
        });
        return config;
    },
    images: {
        dangerouslyAllowLocalIP: process.env.NEXT_PUBLIC_APP_ENV === "local",
        remotePatterns: mediaRemotePatterns(),
    },
};

export default withNextIntl(nextConfig);
