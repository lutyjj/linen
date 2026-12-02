import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";

import { ENGLISH } from "../foundation/words";
import { LinenProvider } from "../LinenProvider";
import { SignIn } from "./SignIn";
import { ACCESS_ENGLISH } from "./words";

const PASSWORD = { password: true, firstAccount: false };
const PROVIDER = { name: "Example ID", href: "/auth/start" };

/** An answer the test settles, letting the card hear it before going on. */
function deferred() {
    let keep!: () => void;
    let fail!: (error: unknown) => void;
    const promise = new Promise<void>((resolve, reject) => {
        keep = resolve;
        fail = reject;
    });
    const settled = promise.then(
        () => undefined,
        () => undefined,
    );
    return {
        promise,
        keep: () =>
            act(() => {
                keep();
                return settled;
            }),
        fail: (error: unknown) =>
            act(() => {
                fail(error);
                return settled;
            }),
    };
}

it("says it is reading until the ways in come, and a notice in their place", () => {
    const { rerender } = render(
        <SignIn onSignIn={vi.fn()} onCreateAccount={vi.fn()} />,
    );
    expect(screen.getByText("Reading the server")).toBeVisible();

    rerender(
        <SignIn
            notice="The server does not answer."
            onSignIn={vi.fn()}
            onCreateAccount={vi.fn()}
        />,
    );
    expect(screen.queryByText("Reading the server")).toBeNull();
    expect(screen.getByText("The server does not answer.")).toBeVisible();
});

it("hands the username and password over and waits on the sign-in", async () => {
    const answer = deferred();
    const onSignIn = vi.fn(() => answer.promise);
    render(
        <SignIn
            ways={PASSWORD}
            onSignIn={onSignIn}
            onCreateAccount={vi.fn()}
        />,
    );
    expect(
        screen.getByRole("heading", { name: "Sign in" }),
    ).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText("Username"), "alex");
    await userEvent.type(screen.getByLabelText("Password"), "a long secret");
    const submit = screen.getByRole("button", { name: "Sign in" });
    await userEvent.click(submit);

    expect(onSignIn).toHaveBeenCalledWith({
        username: "alex",
        password: "a long secret",
    });
    expect(submit).toHaveAttribute("aria-busy", "true");
    await userEvent.click(submit);
    expect(onSignIn).toHaveBeenCalledTimes(1);

    await answer.keep();
    await waitFor(() => expect(submit).not.toHaveAttribute("aria-busy"));
});

it("says why a sign-in failed in the app's words, and forgets it on the next", async () => {
    const answers = [deferred(), deferred()];
    const onSignIn = vi
        .fn()
        .mockReturnValueOnce(answers[0]?.promise)
        .mockReturnValueOnce(answers[1]?.promise);
    render(
        <SignIn
            ways={PASSWORD}
            failureOf={(error) => `Refused: ${String(error)}`}
            onSignIn={onSignIn}
            onCreateAccount={vi.fn()}
        />,
    );
    await userEvent.type(screen.getByLabelText("Username"), "alex");
    await userEvent.type(screen.getByLabelText("Password"), "wrong");
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));
    await answers[0]?.fail("wrong password");
    expect(await screen.findByRole("alert")).toHaveTextContent(
        "Refused: wrong password",
    );

    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(screen.queryByText("Refused: wrong password")).toBeNull();
    await answers[1]?.keep();
});

it("says a failure in the words' own sentence where the app gives no failureOf", async () => {
    render(
        <SignIn
            ways={PASSWORD}
            onSignIn={() => Promise.reject(new TypeError("Failed to fetch"))}
            onCreateAccount={vi.fn()}
        />,
    );
    await userEvent.type(screen.getByLabelText("Username"), "alex");
    await userEvent.type(screen.getByLabelText("Password"), "secret");
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
        ACCESS_ENGLISH.failed,
    );
});

it("makes the first account, with the shortest password said under its field", async () => {
    const onCreateAccount = vi.fn();
    render(
        <SignIn
            ways={{ password: true, firstAccount: true }}
            passwordMinLength={10}
            onSignIn={vi.fn()}
            onCreateAccount={onCreateAccount}
        />,
    );
    expect(
        screen.getByRole("heading", { name: "Create the first account" }),
    ).toBeInTheDocument();
    expect(screen.getByText(ACCESS_ENGLISH.firstAccountAbout)).toBeVisible();
    const password = screen.getByLabelText("Password");
    expect(password).toHaveAccessibleDescription("At least 10 characters.");
    expect(password).toHaveAttribute("minlength", "10");

    await userEvent.type(screen.getByLabelText("Your name"), "Alex Doe");
    await userEvent.type(screen.getByLabelText("Username"), "alex");
    await userEvent.type(password, "a long secret");
    await userEvent.click(
        screen.getByRole("button", { name: "Create account" }),
    );
    expect(onCreateAccount).toHaveBeenCalledWith({
        name: "Alex Doe",
        username: "alex",
        password: "a long secret",
    });
});

it("leads with the provider alone, and parts it from a password by a hairline", () => {
    const { rerender } = render(
        <SignIn
            ways={{ password: false, firstAccount: true, provider: PROVIDER }}
            onSignIn={vi.fn()}
            onCreateAccount={vi.fn()}
        />,
    );
    const link = screen.getByRole("link", { name: "Sign in with Example ID" });
    expect(link).toHaveAttribute("href", "/auth/start");
    expect(screen.queryByLabelText("Password")).toBeNull();
    expect(screen.queryByText("or")).toBeNull();
    expect(screen.getByText(ACCESS_ENGLISH.firstByProvider)).toBeVisible();

    rerender(
        <SignIn
            ways={{ ...PASSWORD, provider: PROVIDER }}
            onSignIn={vi.fn()}
            onCreateAccount={vi.fn()}
        />,
    );
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(screen.getByText("or")).toBeVisible();
    expect(screen.queryByText(ACCESS_ENGLISH.firstByProvider)).toBeNull();
});

it("says the app's words", () => {
    render(
        <LinenProvider
            words={{
                ...ENGLISH,
                access: {
                    ...ACCESS_ENGLISH,
                    signIn: "Anmelden",
                    signInWith: (provider) => `Mit ${provider} anmelden`,
                },
            }}
        >
            <SignIn
                ways={{ ...PASSWORD, provider: PROVIDER }}
                onSignIn={vi.fn()}
                onCreateAccount={vi.fn()}
            />
        </LinenProvider>,
    );
    expect(screen.getByRole("button", { name: "Anmelden" })).toBeVisible();
    expect(
        screen.getByRole("link", { name: "Mit Example ID anmelden" }),
    ).toBeVisible();
});

it("says so when the server offers no way in", () => {
    render(
        <SignIn
            ways={{ password: false, firstAccount: false }}
            onSignIn={vi.fn()}
            onCreateAccount={vi.fn()}
        />,
    );
    expect(screen.getByText(ACCESS_ENGLISH.noWay)).toBeVisible();
});
