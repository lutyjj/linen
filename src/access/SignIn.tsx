import { type ReactNode, useState } from "react";

import { Button, buttonClass } from "../controls/Button";
import { Notice } from "../feedback/Notice";
import { Form } from "../fields/Form";
import { TextField } from "../fields/TextField";
import { classes } from "../foundation/classes";
import { isContent } from "../foundation/slot";
import { useWaiting } from "../foundation/waiting";
import { Card, CardBody, CardHead } from "../layout/Card";
import { Separator } from "../layout/Separator";
import { type FailureOf, useFailure } from "./failure";
import { useAccessWords } from "./words";

/** How a server is signed in to, as it says. */
export interface SignInWays {
    /** A username and password sign in. */
    password: boolean;
    /** The server has no account yet, so the first is made here. */
    firstAccount: boolean;
    /** A single sign-on provider, and the address that starts signing in with it. */
    provider?: { name: string; href: string };
}

export interface Credentials {
    username: string;
    password: string;
}

export interface NewAccount extends Credentials {
    name: string;
}

/**
 * The card that signs a person in, or makes a server's first account, in the
 * ways the server offers: a password, a single sign-on provider, or both,
 * parted by a hairline. It stands in a `Standalone` under the app's wordmark.
 *
 * The card knows no transport. The app reads the ways and hands them over,
 * and each submit is the app's act, whose promise the form waits on; a failed
 * act is said in a notice above the button, in the app's words where it gives
 * `failureOf`. What the app learns before the card can act, such as a failure
 * to read the ways or a provider that refused, is its `notice`.
 */
export function SignIn({
    ways,
    notice,
    passwordMinLength,
    failureOf,
    onSignIn,
    onCreateAccount,
}: {
    /** The ways in, or nothing while they are read. */
    ways?: SignInWays;
    /** A failure said above the forms, such as a provider that refused. */
    notice?: ReactNode;
    /** The fewest characters a new password takes, said under its field. */
    passwordMinLength?: number;
    failureOf?: FailureOf;
    /** Signs in; a sign-in that takes a moment is the promise returned. */
    onSignIn: (credentials: Credentials) => void | Promise<unknown>;
    /** Makes the first account and signs in with it. */
    onCreateAccount: (account: NewAccount) => void | Promise<unknown>;
}) {
    const words = useAccessWords();
    const creating = ways?.password === true && ways.firstAccount;
    const provider = ways?.provider;

    return (
        <Card>
            <CardHead
                title={creating ? words.firstAccount : words.signIn}
                description={creating && words.firstAccountAbout}
            />
            <CardBody>
                {isContent(notice) && <Notice tone="danger" title={notice} />}
                {ways === undefined
                    ? !isContent(notice) && (
                          <p className="text-sm text-text-muted">
                              {words.reading}
                          </p>
                      )
                    : !ways.password &&
                      provider === undefined && (
                          <p className="text-sm text-text-secondary">
                              {words.noWay}
                          </p>
                      )}
                {ways?.password && (
                    <AccountForm
                        key={String(creating)}
                        first={creating}
                        passwordMinLength={passwordMinLength}
                        failureOf={failureOf}
                        onSignIn={onSignIn}
                        onCreateAccount={onCreateAccount}
                    />
                )}
                {provider !== undefined && (
                    <div className="flex flex-col gap-2">
                        {ways?.password && <Separator>{words.or}</Separator>}
                        {/* The server answers this address, so the page
                            loads it rather than the app's navigation. */}
                        <a
                            className={classes(
                                buttonClass(
                                    ways?.password ? "default" : "primary",
                                ),
                                // A provider's name is the server's to
                                // choose, so a long one wraps.
                                "h-auto min-h-(--height-control) w-full py-1 text-center wrap-anywhere whitespace-normal",
                            )}
                            href={provider.href}
                        >
                            {words.signInWith(provider.name)}
                        </a>
                        {ways?.firstAccount && (
                            <p className="text-xs text-text-secondary">
                                {words.firstByProvider}
                            </p>
                        )}
                    </div>
                )}
            </CardBody>
        </Card>
    );
}

/**
 * Signing in with a password, or making the first account, which also takes a
 * name and a new password. The failure of its act stands over its one action,
 * which fills the column and is busy while the act waits.
 */
function AccountForm({
    first,
    passwordMinLength,
    failureOf,
    onSignIn,
    onCreateAccount,
}: {
    first: boolean;
    passwordMinLength?: number;
    failureOf?: FailureOf;
    onSignIn: (credentials: Credentials) => void | Promise<unknown>;
    onCreateAccount: (account: NewAccount) => void | Promise<unknown>;
}) {
    const words = useAccessWords();
    const [name, setName] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [failure, attempt] = useFailure(failureOf);
    const [busy, wait] = useWaiting();
    const minLength = first ? passwordMinLength : undefined;
    return (
        <Form
            className="flex flex-col gap-4"
            onSubmit={() =>
                wait(
                    attempt(
                        first
                            ? onCreateAccount({ name, username, password })
                            : onSignIn({ username, password }),
                    ),
                )
            }
        >
            {first && (
                <TextField
                    label={words.yourName}
                    name="name"
                    autoComplete="name"
                    required
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                />
            )}
            <TextField
                label={words.username}
                name="username"
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                required
                value={username}
                onChange={(event) => setUsername(event.target.value)}
            />
            <TextField
                label={words.password}
                hint={minLength !== undefined && words.atLeast(minLength)}
                type="password"
                name="password"
                autoComplete={first ? "new-password" : "current-password"}
                required
                minLength={minLength}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
            />
            {failure !== undefined && <Notice tone="danger" title={failure} />}
            <Button
                type="submit"
                variant="primary"
                busy={busy}
                className="w-full"
            >
                {first ? words.createAccount : words.signIn}
            </Button>
        </Form>
    );
}
