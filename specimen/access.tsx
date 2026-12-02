import { useState } from "react";

import {
    type AccessToken,
    AccessTokens,
    type CreatedToken,
    SignIn,
} from "../src";

/** An answer that comes after a moment, as a server's does. */
function later<T>(answer: () => T): Promise<T> {
    return new Promise((keep) => setTimeout(keep, 900)).then(answer);
}

/** The samples' failures carry words written for the person. */
const said = (error: unknown) =>
    error instanceof Error ? error.message : String(error);

const ignored = () => undefined;

/**
 * The sign-in card on its screen: a password and a provider, or the first
 * account. Any password but "a long secret" is refused.
 */
export function SignInSample({ first }: { first: boolean }) {
    return (
        <SignIn
            ways={{
                password: true,
                firstAccount: first,
                provider: { name: "Example ID", href: "#provider" },
            }}
            passwordMinLength={10}
            failureOf={said}
            onSignIn={({ password }) =>
                later(() => {
                    if (password !== "a long secret") {
                        throw new Error("The username or password is wrong.");
                    }
                })
            }
            onCreateAccount={() =>
                later(() => {
                    throw new Error("This sample makes no accounts.");
                })
            }
        />
    );
}

const DAY = 86_400_000;

/** Tokens a sample keeps in memory; a token named "Taken" is refused. */
export function TokensSample() {
    const [tokens, setTokens] = useState<AccessToken[]>(() => [
        {
            id: 1,
            name: "Nightly export",
            readOnly: true,
            createdAt: new Date(Date.now() - 12 * DAY),
            lastUsedAt: new Date(Date.now() - 3_600_000),
        },
        {
            id: 2,
            name: "Report builder",
            readOnly: false,
            createdAt: new Date(Date.now() - 2 * DAY),
            lastUsedAt: null,
        },
    ]);
    return (
        <AccessTokens
            tokens={tokens}
            failureOf={said}
            onCreate={({ name, readOnly }) =>
                later((): CreatedToken => {
                    if (name === "Taken") {
                        throw new Error("A token has this name.");
                    }
                    const token = {
                        id: Date.now(),
                        name,
                        readOnly,
                        createdAt: new Date(),
                        lastUsedAt: null,
                    };
                    setTokens((all) => [...all, token]);
                    return { token, secret: "tok_example_0000" };
                })
            }
            onRevoke={(gone) =>
                later(() =>
                    setTokens((all) => all.filter((one) => one.id !== gone.id)),
                )
            }
        />
    );
}

/** The sign-in card in each state it can stand in, side by side. */
export function SignInStates() {
    const states = [
        { name: "Reading", ways: undefined },
        {
            name: "Failed to read",
            ways: undefined,
            notice: "The server does not answer.",
        },
        {
            name: "Provider alone, no account yet",
            ways: {
                password: false,
                firstAccount: true,
                provider: { name: "Example ID", href: "#provider" },
            },
        },
        {
            name: "Password alone, the provider refused",
            ways: { password: true, firstAccount: false },
            notice: "The sign-in provider refused the sign-in.",
        },
        { name: "No way in", ways: { password: false, firstAccount: false } },
    ];
    return (
        <div className="grid items-start gap-4 md:grid-cols-2">
            {states.map(({ name, ways, notice }) => (
                <figure key={name} className="flex flex-col gap-1">
                    <SignIn
                        ways={ways}
                        notice={notice}
                        onSignIn={ignored}
                        onCreateAccount={ignored}
                    />
                    <figcaption className="text-xs text-text-muted">
                        {name}
                    </figcaption>
                </figure>
            ))}
        </div>
    );
}

/** The tokens card while it reads, with none, and when reading failed. */
export function TokensStates() {
    const states = [
        { name: "Reading", tokens: undefined },
        { name: "None yet", tokens: [] },
        {
            name: "Failed to read",
            tokens: undefined,
            notice: "The tokens could not be read.",
        },
    ];
    return (
        <div className="grid items-start gap-4 md:grid-cols-2">
            {states.map(({ name, tokens, notice }) => (
                <figure key={name} className="flex flex-col gap-1">
                    <AccessTokens
                        tokens={tokens}
                        notice={notice}
                        onCreate={() =>
                            Promise.reject(
                                new Error("This sample makes no tokens."),
                            )
                        }
                        failureOf={said}
                        onRevoke={() => Promise.resolve()}
                    />
                    <figcaption className="text-xs text-text-muted">
                        {name}
                    </figcaption>
                </figure>
            ))}
        </div>
    );
}
