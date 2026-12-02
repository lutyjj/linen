import { type AccessWords, useWords } from "../foundation/words";

const UNITS: readonly [Intl.RelativeTimeFormatUnit, number][] = [
    ["day", 86_400],
    ["hour", 3_600],
    ["minute", 60],
];

/** How long ago, in the largest unit that is at least one. */
function ago(time: Date): string {
    const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
    const seconds = Math.round((time.getTime() - Date.now()) / 1000);
    for (const [unit, size] of UNITS) {
        if (Math.abs(seconds) >= size) {
            return relative.format(Math.round(seconds / size), unit);
        }
    }
    return relative.format(seconds, "second");
}

export const ACCESS_ENGLISH: AccessWords = {
    signIn: "Sign in",
    username: "Username",
    password: "Password",
    or: "or",
    signInWith: (provider) => `Sign in with ${provider}`,
    reading: "Reading the server",
    firstAccount: "Create the first account",
    firstAccountAbout:
        "This server has no accounts yet, so the one made here is the first.",
    firstByProvider:
        "The first person to sign in creates the server's first account.",
    noWay: "This server offers no way to sign in.",
    yourName: "Your name",
    createAccount: "Create account",
    atLeast: (characters) => `At least ${characters} characters.`,
    failed: "That did not go through. Try again in a moment.",
    tokens: "Access tokens",
    tokensAbout:
        "Scripts and agents send a token instead of signing in. It acts as you until you revoke it; give each its own, so you can revoke one alone.",
    newToken: "New token",
    readingTokens: "Reading tokens",
    noTokens: "No tokens yet.",
    readOnly: "Read only",
    fullAccess: "Full access",
    readOnlyMeans: "It can read but change nothing.",
    fullAccessMeans: "It acts as you.",
    tokenUse: (created, lastUsed) =>
        `Created ${created}, ${lastUsed === undefined ? "never used" : `last used ${lastUsed}`}`,
    ago,
    revoke: "Revoke",
    revokeToken: (name) => `Revoke ${name}`,
    revokeTitle: (name) => `Revoke ${name}?`,
    revokeMeans:
        "Whatever uses it stops working at once. This cannot be undone.",
    revoked: (name) => `${name} revoked`,
    notRevoked: (name, failure) => `${name} was not revoked. ${failure}`,
    newTokenTitle: "New access token",
    newTokenAbout: "It works until you revoke it.",
    tokenName: "Name",
    tokenNameHint: "What will hold it, so you know which to revoke.",
    tokenNamePlaceholder: "Backup script",
    createToken: "Create token",
    tokenReady: (name) => `${name} is ready`,
    finish: "Done",
    token: "Token",
    giveToken: "Give it to the script or agent that will use it.",
    tokenSecret: "Access token",
    copyToken: "Copy token",
};

/** The app's words for signing in and tokens, or linen's English. */
export function useAccessWords(): AccessWords {
    return useWords().access ?? ACCESS_ENGLISH;
}
