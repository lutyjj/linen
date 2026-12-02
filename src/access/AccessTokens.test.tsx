import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { expect, it, vi } from "vitest";

import { ENGLISH } from "../foundation/words";
import { LinenProvider } from "../LinenProvider";
import { ToastProvider } from "../overlays/Toast";
import {
    type AccessToken,
    AccessTokens,
    type CreatedToken,
} from "./AccessTokens";
import { ACCESS_ENGLISH } from "./words";

const BACKUP: AccessToken = {
    id: 1,
    name: "Backup script",
    readOnly: true,
    createdAt: new Date("2030-01-02T00:00:00Z"),
    lastUsedAt: null,
};
const DEPLOY: AccessToken = {
    id: "deploy",
    name: "Deploy",
    readOnly: false,
    createdAt: new Date("2030-01-03T00:00:00Z"),
    lastUsedAt: new Date("2030-01-04T00:00:00Z"),
};

/** linen's words, with times as their day so the tests own them. */
function Speaking({ children }: { children: ReactNode }) {
    return (
        <LinenProvider
            words={{
                ...ENGLISH,
                access: {
                    ...ACCESS_ENGLISH,
                    ago: (time) => time.toISOString().slice(0, 10),
                },
            }}
        >
            <ToastProvider>{children}</ToastProvider>
        </LinenProvider>
    );
}

type Props = Parameters<typeof AccessTokens>[0];

function card(props: Partial<Props> = {}) {
    return (
        <Speaking>
            <AccessTokens
                tokens={[BACKUP, DEPLOY]}
                onCreate={vi.fn()}
                onRevoke={vi.fn()}
                {...props}
            />
        </Speaking>
    );
}

const tokens = (props: Partial<Props> = {}) => render(card(props));

it("says it is reading, then that there are none, and a notice in the list's place", () => {
    const { rerender } = tokens({ tokens: undefined });
    expect(screen.getByText("Reading tokens")).toBeVisible();

    rerender(card({ tokens: [] }));
    expect(screen.getByText("No tokens yet.")).toBeVisible();

    rerender(
        card({ tokens: undefined, notice: "The tokens could not be read." }),
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
        "The tokens could not be read.",
    );
    expect(screen.queryByText("Reading tokens")).toBeNull();
});

it("lists each token with its reach and when it was used", () => {
    tokens();
    expect(screen.getByText("Backup script")).toBeVisible();
    expect(screen.getByText("Read only")).toBeVisible();
    expect(screen.getByText("Created 2030-01-02, never used")).toBeVisible();
    expect(screen.getByText("Full access")).toBeVisible();
    expect(
        screen.getByText("Created 2030-01-03, last used 2030-01-04"),
    ).toBeVisible();
});

it("makes a token, shows its secret once, and starts empty when opened again", async () => {
    const made: CreatedToken = {
        token: { ...BACKUP, id: 3, name: "Nightly" },
        secret: "tok_example_0000",
    };
    const onCreate = vi.fn(() => Promise.resolve(made));
    tokens({ onCreate });
    await userEvent.click(screen.getByRole("button", { name: "New token" }));
    const dialog = await screen.findByRole("dialog");
    const create = within(dialog).getByRole("button", { name: "Create token" });
    expect(create).toBeDisabled();

    await userEvent.type(within(dialog).getByLabelText("Name"), "  Nightly ");
    await userEvent.click(within(dialog).getByRole("checkbox"));
    await userEvent.click(create);
    expect(onCreate).toHaveBeenCalledWith({ name: "Nightly", readOnly: true });
    expect(
        await within(dialog).findByRole("heading", {
            name: "Nightly is ready",
        }),
    ).toBeVisible();
    expect(within(dialog).getByLabelText("Access token")).toHaveTextContent(
        /^tok_example_0000$/,
    );

    await userEvent.click(within(dialog).getByRole("button", { name: "Done" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await userEvent.click(screen.getByRole("button", { name: "New token" }));
    const again = await screen.findByRole("dialog");
    expect(within(again).getByLabelText("Name")).toHaveValue("");
    expect(within(again).queryByText("tok_example_0000")).toBeNull();
});

it("says why a token was not made and keeps the dialog", async () => {
    tokens({
        failureOf: () => "A token has this name.",
        onCreate: () => Promise.reject(new Error("conflict")),
    });
    await userEvent.click(screen.getByRole("button", { name: "New token" }));
    const dialog = await screen.findByRole("dialog");
    await userEvent.type(
        within(dialog).getByLabelText("Name"),
        "Backup script",
    );
    await userEvent.click(
        within(dialog).getByRole("button", { name: "Create token" }),
    );
    expect(await within(dialog).findByRole("alert")).toHaveTextContent(
        "A token has this name.",
    );
    expect(screen.getByRole("dialog")).toBe(dialog);
});

it("revokes a token after a confirmation and says so", async () => {
    const onRevoke = vi.fn(() => Promise.resolve());
    tokens({ onRevoke });
    await userEvent.click(
        screen.getByRole("button", { name: "Revoke Backup script" }),
    );
    const confirm = await screen.findByRole("alertdialog");
    expect(confirm).toHaveAccessibleName("Revoke Backup script?");
    await userEvent.click(
        within(confirm).getByRole("button", { name: "Revoke" }),
    );
    expect(onRevoke).toHaveBeenCalledWith(BACKUP);
    expect(await screen.findByText("Backup script revoked")).toBeVisible();
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    await waitFor(() =>
        expect(screen.getByRole("button", { name: "New token" })).toHaveFocus(),
    );
});

it("hands the focus to its own action when the revoke takes the row away", async () => {
    let revoked = false;
    const { rerender } = tokens({
        onRevoke: () => {
            revoked = true;
            return Promise.resolve();
        },
    });
    await userEvent.click(
        screen.getByRole("button", { name: "Revoke Backup script" }),
    );
    const confirm = await screen.findByRole("alertdialog");
    await userEvent.click(
        within(confirm).getByRole("button", { name: "Revoke" }),
    );
    await waitFor(() => expect(revoked).toBe(true));
    rerender(card({ tokens: [DEPLOY] }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    await waitFor(() =>
        expect(screen.getByRole("button", { name: "New token" })).toHaveFocus(),
    );
});

it("keeps the confirmation and says why a token was not revoked", async () => {
    tokens({
        failureOf: () => "The server is read only.",
        onRevoke: () => Promise.reject(new Error("refused")),
    });
    await userEvent.click(
        screen.getByRole("button", { name: "Revoke Deploy" }),
    );
    const confirm = await screen.findByRole("alertdialog");
    await userEvent.click(
        within(confirm).getByRole("button", { name: "Revoke" }),
    );
    expect(
        await screen.findByText(
            "Deploy was not revoked. The server is read only.",
        ),
    ).toBeVisible();
    expect(screen.getByRole("alertdialog")).toBe(confirm);

    await userEvent.click(
        within(confirm).getByRole("button", { name: "Cancel" }),
    );
    await waitFor(() =>
        expect(
            screen.getByRole("button", { name: "Revoke Deploy" }),
        ).toHaveFocus(),
    );
});

it("says what a reach may do in the app's words", async () => {
    render(
        <LinenProvider
            words={{
                ...ENGLISH,
                access: {
                    ...ACCESS_ENGLISH,
                    readOnlyMeans: "It reads the archive.",
                },
            }}
        >
            <ToastProvider>
                <AccessTokens
                    tokens={[]}
                    onCreate={vi.fn()}
                    onRevoke={vi.fn()}
                />
            </ToastProvider>
        </LinenProvider>,
    );
    await userEvent.click(screen.getByRole("button", { name: "New token" }));
    expect(
        await within(await screen.findByRole("dialog")).findByText(
            "It reads the archive.",
        ),
    ).toBeVisible();
});

it("says a time in English as how long ago, whatever the browser's language", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2030-01-10T12:00:00Z"));
    const built = vi.spyOn(Intl, "RelativeTimeFormat");
    try {
        expect(ACCESS_ENGLISH.ago(new Date("2030-01-07T12:00:00Z"))).toBe(
            "3 days ago",
        );
        expect(ACCESS_ENGLISH.ago(new Date("2030-01-10T10:00:00Z"))).toBe(
            "2 hours ago",
        );
        expect(ACCESS_ENGLISH.ago(new Date("2030-01-10T12:00:00Z"))).toBe(
            "now",
        );
        for (const [locale] of built.mock.calls) expect(locale).toBe("en");
    } finally {
        built.mockRestore();
        vi.useRealTimers();
    }
});
