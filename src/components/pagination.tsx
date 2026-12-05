import { AppLink, type LinkComponent } from "./link.js";

export interface PaginationProps {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  hrefForPage: (page: number) => string;
  label?: string;
  linkComponent?: LinkComponent;
}

export function Pagination({
  currentPage,
  hrefForPage,
  label = "Pages",
  linkComponent,
  pageSize,
  totalItems,
  totalPages,
}: PaginationProps) {
  const safePageSize = Math.max(1, Math.floor(pageSize));
  const safeTotalItems = Math.max(0, Math.floor(totalItems));
  const safeTotalPages = Math.max(1, Math.floor(totalPages));
  const safePage = Math.min(
    safeTotalPages,
    Math.max(1, Math.floor(currentPage)),
  );
  const start = safeTotalItems === 0 ? 0 : (safePage - 1) * safePageSize + 1;
  const end = Math.min(safePage * safePageSize, safeTotalItems);
  const previousPage = safePage - 1;
  const nextPage = safePage + 1;

  return (
    <nav aria-label={label} className="lbc-pagination">
      <span className="lbc-pagination-count">
        {start}–{end} of {safeTotalItems}
      </span>
      <div className="lbc-pagination-controls">
        {previousPage < 1 ? (
          <span aria-disabled="true" className="lbc-page-link is-disabled">
            Previous
          </span>
        ) : (
          <AppLink
            aria-label={`Go to page ${previousPage}`}
            className="lbc-page-link"
            component={linkComponent}
            href={hrefForPage(previousPage)}
            rel="prev"
          >
            Previous
          </AppLink>
        )}
        <span aria-current="page" className="lbc-page-current">
          Page {safePage} of {safeTotalPages}
        </span>
        {nextPage > safeTotalPages ? (
          <span aria-disabled="true" className="lbc-page-link is-disabled">
            Next
          </span>
        ) : (
          <AppLink
            aria-label={`Go to page ${nextPage}`}
            className="lbc-page-link"
            component={linkComponent}
            href={hrefForPage(nextPage)}
            rel="next"
          >
            Next
          </AppLink>
        )}
      </div>
    </nav>
  );
}
