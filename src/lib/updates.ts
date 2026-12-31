export interface Release {
  /** YYYY-MM-DD */
  date: string;
  updates: { title: string; description: string }[];
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isRealDate = (value: unknown): value is string => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
};

const extraKeys = (value: Record<string, unknown>, allowed: string[]) =>
  Object.keys(value).filter((key) => !allowed.includes(key));

/** Lists the mistakes in updates.json in plain words. The tests fail if there are any. */
export function findUpdateMistakes(releases: unknown): string[] {
  if (!Array.isArray(releases) || releases.length === 0) {
    return ["updates.json must be a list with at least one release."];
  }

  const mistakes: string[] = [];
  let previousDate: string | null = null;

  releases.forEach((release: unknown, index) => {
    const name = `Release ${index + 1} from the top`;
    if (!isObject(release)) {
      mistakes.push(`${name} must have a "date" and "updates".`);
      return;
    }

    for (const key of extraKeys(release, ["date", "updates"])) {
      mistakes.push(`${name} has an unknown field "${key}". Use only "date" and "updates".`);
    }

    if (!isRealDate(release.date)) {
      mistakes.push(`${name} needs a real date written like "2027-01-31".`);
    } else {
      if (previousDate !== null && release.date >= previousDate) {
        mistakes.push(
          `${name} (${release.date}) must be older than the release above it (${previousDate}). Put the newest release first, and use each date only once.`
        );
      }
      previousDate = release.date;
    }

    if (!Array.isArray(release.updates) || release.updates.length === 0) {
      mistakes.push(`${name} needs at least one update.`);
      return;
    }

    release.updates.forEach((update: unknown, updateIndex) => {
      const updateName = `${name}, update ${updateIndex + 1}`;
      if (!isObject(update)) {
        mistakes.push(`${updateName} must have a "title" and "description".`);
        return;
      }
      for (const key of ["title", "description"]) {
        const text = update[key];
        if (typeof text !== "string" || text.trim() === "") {
          mistakes.push(`${updateName} is missing its ${key}.`);
        }
      }
      for (const key of extraKeys(update, ["title", "description"])) {
        mistakes.push(`${updateName} has an unknown field "${key}". Use only "title" and "description".`);
      }
    });
  });

  return mistakes;
}
