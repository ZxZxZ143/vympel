"use client";

import type {Page} from "@/api/types/PageType";
import {PaginationView} from "@/components/ui/shared/Pagination";
import {paginationHref} from "@/lib/paginationUrl";

type Props = {pageData: Page<unknown>; path: string; scrollTargetId: string};

/** Takes its path as a prop: URL hooks would see the rewritten listing route and opt the cached page out of SSR. */
const BrandPagination = ({pageData, path, scrollTargetId}: Props) => (
    <PaginationView
        pageData={pageData}
        pageHref={(page) => paginationHref(path, new URLSearchParams(), page, scrollTargetId)}
    />
);

export default BrandPagination;
