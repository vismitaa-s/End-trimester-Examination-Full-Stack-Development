import { ShieldAlert, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import Badge from './Badge';

export default function CommunityRulesPanel({
  community,
  errors = [],
  warnings = [],
  validating = false,
}) {
  if (!community) {
    return (
      <aside className="bg-sand/75 border border-sand rounded-2xl p-5 shadow-soft h-fit">
        <h2 className="font-editorial text-lg font-bold text-burgundy mb-2">Community Rules</h2>
        <p className="text-sm text-ink/80">
          Choose a community on the left to preview its live posting rules, flair requirements, and
          link settings.
        </p>
      </aside>
    );
  }

  const errorRuleTitles = new Set(errors.map((e) => e.ruleTitle).filter(Boolean));
  const warningRuleTitles = new Set(warnings.map((w) => w.ruleTitle).filter(Boolean));
  const settings = community.settings || {};

  return (
    <aside
      aria-label={`Rules for r/${community.name}`}
      className="bg-sand/75 border border-sand rounded-2xl p-5 shadow-soft space-y-4 h-fit lg:sticky lg:top-20"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="font-editorial text-lg font-bold text-burgundy">
            r/{community.name} Rules
          </h2>
          <p className="text-xs text-ink/80 mt-0.5">{community.description}</p>
        </div>
        {validating && (
          <span className="text-[11px] font-medium text-burgundy shrink-0">Checking...</span>
        )}
      </div>

      {/* Live status pill */}
      <div className="flex flex-wrap gap-2">
        {errors.length === 0 ? (
          <Badge variant="sand">
            <CheckCircle2 className="w-3.5 h-3.5 text-burgundy" aria-hidden="true" />
            Ready to publish
          </Badge>
        ) : (
          <Badge variant="burgundy">
            <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
            {errors.length} {errors.length === 1 ? 'rule blocked' : 'rules blocked'}
          </Badge>
        )}
        {warnings.length > 0 && (
          <Badge variant="dusty">
            <AlertTriangle className="w-3.5 h-3.5 text-burgundy" aria-hidden="true" />
            {warnings.length} {warnings.length === 1 ? 'warning' : 'warnings'}
          </Badge>
        )}
      </div>

      {/* Quick policy pills */}
      <div className="grid grid-cols-2 gap-2 text-xs bg-creme/85 border border-sand rounded-xl p-3">
        <div>
          <span className="text-ink/70 block">Min title</span>
          <span className="font-semibold text-burgundy">{settings.minTitleLength || 5} chars</span>
        </div>
        <div>
          <span className="text-ink/70 block">Flair</span>
          <span className="font-semibold text-burgundy">
            {settings.flairRequired ? 'Required' : 'Optional'}
          </span>
        </div>
        <div>
          <span className="text-ink/70 block">External links</span>
          <span className="font-semibold text-burgundy">
            {settings.allowLinks === false ? 'Not allowed' : 'Allowed'}
          </span>
        </div>
        <div>
          <span className="text-ink/70 block">Restricted terms</span>
          <span className="font-semibold text-burgundy">
            {settings.bannedKeywords?.length || 0} filters
          </span>
        </div>
      </div>

      {/* Individual rules with live violation highlighting */}
      <ol className="space-y-2.5">
        {(community.rules || []).map((rule, index) => {
          const hasError = errorRuleTitles.has(rule.title);
          const hasWarning = !hasError && warningRuleTitles.has(rule.title);

          return (
            <li
              key={rule._id || rule.title}
              className={`rounded-xl p-3 border transition-colors ${
                hasError
                  ? 'bg-burgundy/10 border-burgundy ring-1 ring-burgundy'
                  : hasWarning
                  ? 'bg-dusty/50 border-burgundy/40'
                  : 'bg-creme/75 border-sand'
              }`}
            >
              <div className="flex items-start gap-2">
                {hasError ? (
                  <ShieldAlert className="w-4 h-4 text-burgundy shrink-0 mt-0.5" aria-hidden="true" />
                ) : hasWarning ? (
                  <AlertTriangle className="w-4 h-4 text-burgundy shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <Info className="w-4 h-4 text-burgundy/70 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <div>
                  <p className="text-xs font-bold text-burgundy">
                    {index + 1}. {rule.title}
                  </p>
                  <p className="text-xs text-ink/85 mt-0.5 leading-relaxed">{rule.description}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </aside>
  );
}
