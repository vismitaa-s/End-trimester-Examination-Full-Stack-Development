/**
 * Find the best-matching rule title from a community's rules list for UI highlighting.
 */
function findMatchingRuleTitle(community, keywords, preferredType = null) {
  const rules = community?.rules || [];
  if (rules.length === 0) return null;

  const lowerKeywords = keywords.map((k) => k.toLowerCase());
  const byTypeAndKeyword = rules.find((rule) => {
    if (preferredType && rule.type !== preferredType) return false;
    const text = `${rule.title} ${rule.description}`.toLowerCase();
    return lowerKeywords.some((kw) => text.includes(kw));
  });

  if (byTypeAndKeyword) return byTypeAndKeyword.title;

  const byKeyword = rules.find((rule) => {
    const text = `${rule.title} ${rule.description}`.toLowerCase();
    return lowerKeywords.some((kw) => text.includes(kw));
  });

  if (byKeyword) return byKeyword.title;

  if (preferredType) {
    const byType = rules.find((rule) => rule.type === preferredType);
    if (byType) return byType.title;
  }

  return rules[0].title;
}

/**
 * Validate a post draft against a community's rules and settings.
 * Returns { errors: [{ field, message, ruleTitle }], warnings: [{ field, message, ruleTitle }] }.
 */
function validateDraftAgainstCommunity(draft, community, { isSubmit = false } = {}) {
  const errors = [];
  const warnings = [];

  if (!community) {
    return { errors, warnings };
  }

  const title = (draft.title || '').trim();
  const body = (draft.body || '').trim();
  const type = draft.type || 'text';
  const url = (draft.url || '').trim();
  const flair = (draft.flair || '').trim();
  const settings = community.settings || {};

  // 1. Minimum title length
  const minTitleLength = settings.minTitleLength || 5;
  if ((isSubmit || title.length > 0) && title.length < minTitleLength) {
    errors.push({
      field: 'title',
      message: `Title must be at least ${minTitleLength} characters in r/${community.name}.`,
      ruleTitle: findMatchingRuleTitle(community, ['title', 'length', 'descriptive', 'clear']),
    });
  }

  // 2. Flair requirement & validity
  if (settings.flairRequired && !flair) {
    errors.push({
      field: 'flair',
      message: `A flair is required when posting in r/${community.name}.`,
      ruleTitle: findMatchingRuleTitle(community, ['flair', 'tag', 'categor']),
    });
  } else if (flair && Array.isArray(settings.flairs) && settings.flairs.length > 0 && !settings.flairs.includes(flair)) {
    errors.push({
      field: 'flair',
      message: `Flair "${flair}" is not allowed in r/${community.name}.`,
      ruleTitle: findMatchingRuleTitle(community, ['flair', 'tag']),
    });
  }

  // 3. Link restrictions
  const urlPattern = /https?:\/\/[^\s]+/i;
  const hasBodyUrl = urlPattern.test(body);
  const hasTitleUrl = urlPattern.test(title);

  if (settings.allowLinks === false && (type === 'link' || url || hasBodyUrl || hasTitleUrl)) {
    const field = type === 'link' || url ? 'url' : hasTitleUrl ? 'title' : 'body';
    errors.push({
      field,
      message: `External links are disabled in r/${community.name}.`,
      ruleTitle: findMatchingRuleTitle(community, ['link', 'url', 'self-promotion', 'promo', 'text']),
    });
  }

  // 4. URL required for link/image posts on submit or when partially filled
  if ((type === 'link' || type === 'image') && isSubmit && !url) {
    errors.push({
      field: 'url',
      message: `Please provide a valid URL for ${type} posts.`,
      ruleTitle: findMatchingRuleTitle(community, ['link', 'image', 'source', 'url']),
    });
  }

  // 5. Banned keywords check
  const bannedKeywords = Array.isArray(settings.bannedKeywords) ? settings.bannedKeywords : [];
  for (const rawKeyword of bannedKeywords) {
    const kw = (rawKeyword || '').trim().toLowerCase();
    if (!kw) continue;
    const inTitle = title.toLowerCase().includes(kw);
    const inBody = body.toLowerCase().includes(kw);
    if (inTitle || inBody) {
      errors.push({
        field: inTitle ? 'title' : 'body',
        message: `Contains restricted phrase "${rawKeyword}" disallowed by r/${community.name}.`,
        ruleTitle: findMatchingRuleTitle(community, ['keyword', 'spam', 'promotion', 'banned', 'prohibited', 'respect']),
      });
    }
  }

  // --- Non-blocking Warnings ---

  // All-caps title check
  const letterMatches = title.match(/[a-zA-Z]/g) || [];
  if (letterMatches.length >= 6 && title === title.toUpperCase()) {
    warnings.push({
      field: 'title',
      message: 'Avoid writing titles in ALL CAPS so threads stay easy to read.',
      ruleTitle: findMatchingRuleTitle(community, ['caps', 'title', 'tone', 'courtesy'], 'warning'),
    });
  }

  // Very long title check
  if (title.length > 160) {
    warnings.push({
      field: 'title',
      message: 'Long titles may truncate on smaller screens; consider moving details into the body.',
      ruleTitle: findMatchingRuleTitle(community, ['title', 'concise', 'length'], 'warning'),
    });
  }

  // Short body context warning
  if (type === 'text' && body.length > 0 && body.length < 20) {
    warnings.push({
      field: 'body',
      message: 'Adding a little more context helps spark richer replies.',
      ruleTitle: findMatchingRuleTitle(community, ['context', 'effort', 'detail', 'quality'], 'warning'),
    });
  }

  // Optional flair suggestion
  if (!settings.flairRequired && !flair && Array.isArray(settings.flairs) && settings.flairs.length > 0 && title.length >= minTitleLength) {
    warnings.push({
      field: 'flair',
      message: 'Adding an optional flair helps community members filter posts.',
      ruleTitle: findMatchingRuleTitle(community, ['flair', 'tag'], 'warning'),
    });
  }

  // Link in text body suggestion
  if (type === 'text' && hasBodyUrl && settings.allowLinks !== false) {
    warnings.push({
      field: 'body',
      message: 'Link detected in text body — consider a Link post if sharing an external resource.',
      ruleTitle: findMatchingRuleTitle(community, ['link', 'source'], 'warning'),
    });
  }

  return { errors, warnings };
}

module.exports = { validateDraftAgainstCommunity };
