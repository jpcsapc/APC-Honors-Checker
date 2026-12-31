export const FEEDBACK_COOLDOWN_MS = 3 * 60 * 1000;
export const MAX_SUBJECT_LENGTH = 100;
export const MAX_MESSAGE_LENGTH = 5000;

const FEEDBACK_TYPES = ["bug", "feature", "general"] as const;
const CONTEXT_FIELDS = ["browser", "os", "screenResolution", "timestamp"] as const;
const MAX_CONTEXT_LENGTH = 100;
const MAX_CONTACT_LENGTH = 200;

export interface Feedback {
  feedbackType: (typeof FEEDBACK_TYPES)[number];
  subject: string;
  message: string;
  contactInfo: string;
  userContext: Record<(typeof CONTEXT_FIELDS)[number], string>;
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const singleLine = (value: unknown): string =>
  typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";

/** Checks a request body and returns the cleaned-up feedback, or an error the user can act on. */
export function parseFeedback(body: unknown): Feedback | { error: string } {
  if (!isObject(body)) return { error: "Please fill in the feedback form and try again." };

  const feedbackType = FEEDBACK_TYPES.find((type) => type === body.feedbackType);
  if (!feedbackType) return { error: "Please select a feedback type." };

  const subject = singleLine(body.subject);
  if (subject === "") return { error: "Subject is required." };
  if (subject.length > MAX_SUBJECT_LENGTH) return { error: `Subject must not exceed ${MAX_SUBJECT_LENGTH} characters.` };

  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (message === "") return { error: "Detailed message is required." };
  if (message.length > MAX_MESSAGE_LENGTH) return { error: `Message must not exceed ${MAX_MESSAGE_LENGTH} characters.` };
  if (/(.)\1{10,}/.test(message)) return { error: "Message contains invalid repeated characters." };

  const contactInfo = singleLine(body.contactInfo);
  if (contactInfo.length > MAX_CONTACT_LENGTH) return { error: "Contact information is too long." };
  if (contactInfo !== "" && body.consent !== true) {
    return { error: "Please consent to be contacted if you provide contact information." };
  }

  const context = isObject(body.userContext) ? body.userContext : {};
  const userContext = Object.fromEntries(
    CONTEXT_FIELDS.map((field) => [field, singleLine(context[field])])
  ) as Feedback["userContext"];
  if (Object.values(userContext).some((value) => value === "" || value.length > MAX_CONTEXT_LENGTH)) {
    return { error: "Your browser details are missing. Please reload the page and try again." };
  }

  return { feedbackType, subject, message, contactInfo, userContext };
}

/** Milliseconds left before another submission is allowed, given when the wait ends. */
export function cooldownLeft(until: string | null | undefined, now = Date.now()): number {
  const left = Number(until) - now;
  return left > 0 && left <= FEEDBACK_COOLDOWN_MS ? left : 0;
}

// Order matters: most browsers also include "Chrome" and "Safari" in their name,
// and Android and iOS also mention "Linux" and "Mac OS".
const BROWSERS: [RegExp, string][] = [
  [/Edg(e|A|iOS)?\//, "Edge"],
  [/OPR\/|Opera|OPiOS\//, "Opera"],
  [/SamsungBrowser\//, "Samsung Internet"],
  [/Firefox\/|FxiOS\//, "Firefox"],
  [/Chrome\/|CriOS\//, "Chrome"],
  [/Safari\//, "Safari"],
];
const SYSTEMS: [RegExp, string][] = [
  [/Android/, "Android"],
  [/iPhone|iPad|iPod/, "iOS"],
  [/Windows/, "Windows"],
  [/Macintosh|Mac OS/, "macOS"],
  [/CrOS/, "ChromeOS"],
  [/Linux/, "Linux"],
];

const match = (userAgent: string, list: [RegExp, string][]) =>
  list.find(([pattern]) => pattern.test(userAgent))?.[1] ?? "Unknown";

export const detectBrowser = (userAgent: string): string => match(userAgent, BROWSERS);
export const detectOS = (userAgent: string): string => match(userAgent, SYSTEMS);
