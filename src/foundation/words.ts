import { createContext, use } from "react";

/**
 * The few words the components say on their own: a dialog's way out, a
 * toast's undo, the result of a copy. Everything else a component shows, the
 * caller hands it. An app that speaks another language, or several, gives the
 * provider its own.
 */
export interface Words {
    cancel: string;
    undo: string;
    dismiss: string;
    /** The toasts' region, which names the key that reaches it. */
    notifications: string;
    copy: string;
    copied: string;
    /** The browser refused the clipboard, so the text has to be taken by hand. */
    copyRefused: string;
    /** Under a secret shown once, where the app says nothing of its own. */
    shownOnce: string;
    expandRail: string;
    collapseRail: string;
    remove: string;
    /** Said after a step of a task that is done. */
    done: string;
    /** Saves a block of text as a file. */
    download: string;
    /** Brings a block of text that grows back to its newest lines. */
    latestLines: string;
    /**
     * A gauge's value in words, read out with each mark on its bar by its
     * label, such as "-12 dB, Peak -3 dB, Limit -6 dB".
     */
    gaugeReading: (
        value: string,
        marks: readonly { label: string; value: string }[],
    ) => string;
    /** A number field's step up and step down. */
    increase: string;
    decrease: string;
    /** The trail of screens above the one shown, before its title. */
    breadcrumb: string;
    /** The button a trail folds its outer steps behind. */
    foldedSteps: string;
    /** The question before leaving work that is not saved. */
    leaveUnsaved: string;
    /** The answer that leaves it. */
    leave: string;
    /** What leaving loses, given what each unsaved draft calls itself, such as
     * "the profile"; none when no draft named itself. */
    unsavedLost: (names: readonly string[]) => string;
    /**
     * What signing in and access tokens say. An app that shows neither ships
     * none of it, so `ENGLISH` leaves it out and those components say their
     * own English (`ACCESS_ENGLISH`) unless the app gives its words here.
     */
    access?: AccessWords;
}

/** The words of `SignIn` and `AccessTokens`. */
export interface AccessWords {
    signIn: string;
    username: string;
    password: string;
    /** Parts signing in with a password from signing in with a provider. */
    or: string;
    signInWith: (provider: string) => string;
    /** While the server has not yet said how it is signed in to. */
    reading: string;
    firstAccount: string;
    /** What making the first account does, under its title. */
    firstAccountAbout: string;
    /** Under the provider's button while the server has no account yet. */
    firstByProvider: string;
    /** A server that offers neither a password nor a provider. */
    noWay: string;
    yourName: string;
    createAccount: string;
    /** The hint under a new password that must be this long. */
    atLeast: (characters: number) => string;
    /** A failed act, where the app gives no `failureOf` to say why. */
    failed: string;
    tokens: string;
    tokensAbout: string;
    newToken: string;
    readingTokens: string;
    noTokens: string;
    readOnly: string;
    fullAccess: string;
    /** What a read-only token may do, said beside its status and its checkbox. */
    readOnlyMeans: string;
    /** What a full-access token may do. */
    fullAccessMeans: string;
    /** A time a token was made or last used, as a person reads it. */
    ago: (time: Date) => string;
    /** When a token was made and last used, each already in words. */
    tokenUse: (created: string, lastUsed: string | undefined) => string;
    revoke: string;
    /** The name of the button that revokes one token, among its rows. */
    revokeToken: (name: string) => string;
    revokeTitle: (name: string) => string;
    revokeMeans: string;
    revoked: (name: string) => string;
    notRevoked: (name: string, failure: string) => string;
    newTokenTitle: string;
    newTokenAbout: string;
    tokenName: string;
    tokenNameHint: string;
    tokenNamePlaceholder: string;
    createToken: string;
    tokenReady: (name: string) => string;
    /** Closes the dialog once the token is shown. */
    finish: string;
    token: string;
    giveToken: string;
    /** The secret's own name, for reading it back. */
    tokenSecret: string;
    copyToken: string;
}

export const ENGLISH: Words = {
    cancel: "Cancel",
    undo: "Undo",
    dismiss: "Dismiss",
    notifications: "Notifications (F6)",
    copy: "Copy",
    copied: "Copied",
    copyRefused:
        "This browser blocked the copy. Select the text and copy it yourself.",
    shownOnce:
        "It is shown once and is not kept, so make another if it is lost.",
    expandRail: "Expand sidebar",
    collapseRail: "Collapse sidebar",
    remove: "Remove",
    done: "done",
    download: "Download",
    latestLines: "Latest lines",
    gaugeReading: (value, marks) =>
        [value, ...marks.map((mark) => `${mark.label} ${mark.value}`)].join(
            ", ",
        ),
    increase: "Increase",
    decrease: "Decrease",
    breadcrumb: "Breadcrumb",
    foldedSteps: "More screens above",
    leaveUnsaved: "Leave without saving?",
    leave: "Leave",
    unsavedLost: (names) =>
        names.length === 0
            ? "Unsaved changes are lost."
            : `Unsaved changes to ${new Intl.ListFormat("en", { type: "conjunction" }).format(names)} are lost.`,
};

export const WordsContext = createContext<Words>(ENGLISH);

export function useWords(): Words {
    return use(WordsContext);
}
