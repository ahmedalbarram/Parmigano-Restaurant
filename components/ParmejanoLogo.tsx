export function ParmejanoLogo({
  compact = false,
  showTagline = false,
  className = "",
}: {
  compact?: boolean;
  showTagline?: boolean;
  className?: string;
}) {
  return (
    <span
      className={`pmj-logo ${compact ? "is-compact" : ""} ${className}`}
      dir="ltr"
      lang="en"
    >
      <span className="pmj-logo-word">Parmejano</span>
      <span className="pmj-logo-flag" aria-hidden="true">
        <i className="pmj-flag-g" />
        <i className="pmj-flag-w" />
        <i className="pmj-flag-r" />
      </span>
      {showTagline ? (
        <span className="pmj-logo-tag">
          <span className="pmj-tag-g">True</span>{" "}
          <span className="pmj-tag-w">Neapolitan</span>{" "}
          <span className="pmj-tag-r">Mastery</span>
        </span>
      ) : null}
    </span>
  );
}
