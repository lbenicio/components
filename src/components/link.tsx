import {
  createElement,
  type ComponentType,
  type AriaRole,
  type MouseEventHandler,
  type ReactNode,
} from "react";

export interface LinkProps {
  href: string;
  className?: string;
  children?: ReactNode;
  "aria-label"?: string;
  "aria-current"?: "page";
  role?: AriaRole;
  tabIndex?: number;
  rel?: string;
  title?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}

export type LinkComponent = ComponentType<LinkProps>;

export function AppLink({
  component,
  ...props
}: LinkProps & { component?: LinkComponent }) {
  if (component) return createElement(component, props);
  return <a {...props} />;
}
