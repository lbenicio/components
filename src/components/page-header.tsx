import type { ReactNode } from "react";

export interface PageHeaderProps {
  title: string;
  description?: ReactNode;
  eyebrow?: ReactNode;
  actions?: ReactNode;
}

export function PageHeader({
  actions,
  description,
  eyebrow,
  title,
}: PageHeaderProps) {
  return (
    <header className="lbc-page-header">
      <div>
        {eyebrow && <p className="lbc-eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {description && <p className="lbc-page-description">{description}</p>}
      </div>
      {actions && <div className="lbc-page-actions">{actions}</div>}
    </header>
  );
}
