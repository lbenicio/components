# @lbenicio/components

Shared, accessible React components for the lbenicio web applications. The package is framework-neutral: it does not depend on Next.js, Cloudflare, or a router. Apps can use the primitives independently or adopt `ApplicationShell` for the common dashboard layout.

## Status

The package is being prepared for its first public release. After a release is published, install a tagged version:

```sh
npm install @lbenicio/components
```

For a GitHub-based install, pin a release tag or commit rather than the moving `main` branch:

```sh
npm install github:lbenicio/components#<release-tag>
```

React 18.2 and React 19 are supported as peer dependencies. The consuming application supplies React and its router.

## Quick start

Import the stylesheet once from the app's root layout or global stylesheet, then use the components in pages:

```tsx
import "@lbenicio/components/styles.css";
import {
  Button,
  FilterActions,
  FilterBar,
  Pagination,
  PageHeader,
  SortableHeader,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@lbenicio/components";

export function ContactList() {
  return (
    <>
      <PageHeader
        title="Contacts"
        description="Review and respond to messages."
      />
      <FilterBar action="/contacts" method="get">
        <label className="lbc-field">
          <span className="lbc-field-label">Search</span>
          <input className="lbc-input" name="q" type="search" />
        </label>
        <FilterActions>
          <Button type="submit" variant="primary">
            Apply filters
          </Button>
        </FilterActions>
      </FilterBar>
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <SortableHeader
                direction="ascending"
                href="?sort=name&direction=desc"
                label="Name"
              />
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow>
              <TableCell>Example contact</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </TableContainer>
      <Pagination
        currentPage={1}
        pageSize={25}
        totalItems={1}
        totalPages={1}
        hrefForPage={(page) => `?page=${page}`}
      />
    </>
  );
}
```

The stylesheet uses namespaced `--lbc-*` design tokens and `lbc-*` classes. Override the tokens in the consuming app to match its brand. Dark mode styles activate when the root element has `data-theme="dark"`.

## Manager shell

`ApplicationShell` provides the shared dashboard frame, profile display, responsive navigation, header theme switcher, collapsible and resizable sidebar, and footer. Theme, collapse, and width preferences are stored in localStorage under the supplied `storageKey`, so each app should use a distinct value. Use `footer` for custom footer content or `footerNote` to add a note beside the default copyright year. `ManagerShell` remains an alias for the same component. The shell uses plain anchors by default. Pass the app's router link component from a client-side wrapper to preserve client navigation. For Next.js, keep the wrapper in a client module so the link component does not cross a Server Component boundary:

```tsx
"use client";

import Link from "next/link";
import {
  ApplicationShell,
  type ApplicationShellProps,
} from "@lbenicio/components";

export function AppShell(props: Omit<ApplicationShellProps, "linkComponent">) {
  return <ApplicationShell {...props} linkComponent={Link} />;
}
```

An app layout can then pass its own branding, Access profile, and route definitions:

```tsx
<AppShell
  appName="Contact desk"
  storageKey="manager-contact"
  profile={{ name, email, username, picture }}
  navigation={[
    { href: "/", label: "Inbox", activeWhen: ["/", "/contacts"] },
    { href: "/settings/inbound-addresses", label: "Inbound addresses" },
  ]}
  footerNote="Private contact records · Access restricted"
>
  {children}
</AppShell>
```

The profile fields are display-only. Continue to enforce authentication and authorization in the application and API; this UI package does not provide access control.

## Components

- `Button`, `Badge`, `Card`, `Modal`, `Notice`, `EmptyState`, and `PageHeader` for common presentation.
- `FormField`, `TextInput`, `SelectInput`, and `TextArea` for labeled form controls.
- `FilterBar` and `FilterActions` for URL-backed search and filtering forms.
- `Table` primitives and `SortableHeader` for semantic, accessible lists.
- `Pagination` for URL-backed previous/next navigation and result counts.
- `ApplicationShell` (`ManagerShell` alias) for reusable navigation, theming, and account layout.

Components accept native element props where useful. Buttons default to `type="button"`; submit buttons should set `type="submit"`. Sort and pagination URLs are provided by the app so query parameters and routing rules remain owned by the app.

## Development

```sh
make help
make deps
make validate
make dev
make preview
```

`make preview` runs `npm pack --dry-run` to show exactly which files would be published. `make deploy` publishes the package to npm and requires an authenticated npm session. It is not run by CI.

## Releases

Use `make release BUMP=patch`, `minor`, or `major` to update the package version and prepare the changelog entry from Git commits since the last version tag. Review the generated entry, then commit and tag the release through the normal repository process. This command does not publish the package.

## License

GPL-3.0-only. See [LICENSE.txt](LICENSE.txt).
