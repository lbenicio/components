import { Badge } from "./badge.js";
import { Card } from "./card.js";
import { PageHeader } from "./page-header.js";
import type { ManagerProfile } from "./manager-shell.js";

function formatTimestamp(value: number | null | undefined) {
  if (value === null || value === undefined) return "Not shared";
  const date = new Date(value * 1000);
  return Number.isNaN(date.getTime())
    ? "Not shared"
    : new Intl.DateTimeFormat("en", {
        dateStyle: "long",
        timeStyle: "short",
      }).format(date);
}

export function AccountProfile({ profile }: { profile: ManagerProfile }) {
  const details = [
    ["Email", profile.email ?? "Not shared"],
    [
      "Email verification",
      profile.emailVerified === null || profile.emailVerified === undefined
        ? "Not shared"
        : profile.emailVerified
          ? "Verified"
          : "Not verified",
    ],
    ["Username", profile.username || "Not shared"],
    ["Identity provider", profile.identityProvider ?? "Not shared"],
    ["Access subject", profile.subject ?? "Not shared"],
    ["Access issuer", profile.issuer || "Not shared"],
    [
      "Authentication methods",
      profile.authenticationMethods?.length
        ? profile.authenticationMethods.join(", ")
        : "Not shared",
    ],
    ["Signed in", formatTimestamp(profile.issuedAt)],
    ["Session expires", formatTimestamp(profile.expiresAt)],
  ] as const;
  const name =
    profile.name.trim() || profile.email || profile.username || "Account";

  return (
    <div className="lbc-account-page">
      <PageHeader
        description="Identity details supplied by Cloudflare Access and the connected identity provider."
        eyebrow="Your profile"
        title="Account"
        actions={
          <Badge tone={profile.emailVerified ? "success" : "neutral"}>
            {profile.emailVerified ? "Email verified" : "Access authenticated"}
          </Badge>
        }
      />
      <Card className="lbc-account-profile-card">
        <div className="lbc-account-profile-heading">
          {profile.picture ? (
            <img
              alt=""
              className="lbc-account-profile-avatar"
              referrerPolicy="no-referrer"
              src={profile.picture}
            />
          ) : (
            <span
              aria-hidden="true"
              className="lbc-account-profile-avatar is-fallback"
            >
              {(name[0] || "A").toUpperCase()}
            </span>
          )}
          <div>
            <h2>{name}</h2>
            <p>{profile.email ?? profile.username}</p>
          </div>
        </div>
        <dl className="lbc-account-profile-details">
          {details.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <p className="lbc-account-profile-note">
          These fields reflect claims available in the verified Access identity
          token. Optional claims depend on your identity provider; the token
          itself is never displayed.
        </p>
      </Card>
    </div>
  );
}
