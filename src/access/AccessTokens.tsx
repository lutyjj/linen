import { Dialog } from "@base-ui/react/dialog";
import { Plus } from "lucide-react";
import {
    type MouseEvent,
    type ReactNode,
    useId,
    useRef,
    useState,
} from "react";

import { Button } from "../controls/Button";
import { Checkbox } from "../controls/Checkbox";
import { ShownOnce } from "../controls/CopyValue";
import { Notice } from "../feedback/Notice";
import { ExplainedStatus } from "../feedback/Status";
import { Form } from "../fields/Form";
import { TextField } from "../fields/TextField";
import { isContent } from "../foundation/slot";
import { useWaiting } from "../foundation/waiting";
import { Card, CardBody, CardHead, Count, Nothing } from "../layout/Card";
import { SettingRow } from "../layout/Setting";
import { SettlingRows } from "../motion/SettlingRows";
import { Swap } from "../motion/Swap";
import { ConfirmDialog } from "../overlays/ConfirmDialog";
import { DialogCancel, DialogLayout } from "../overlays/Dialog";
import { DialogRoot, DialogShell } from "../overlays/DialogRoot";
import { useToast } from "../overlays/Toast";
import { type FailureOf, useFailure, useSayFailure } from "./failure";
import { useAccessWords } from "./words";

/** A personal access token, as the list shows it. Its secret is never here. */
export interface AccessToken {
    id: string | number;
    name: string;
    readOnly: boolean;
    createdAt: Date;
    lastUsedAt?: Date | null;
}

/** A token just made, with its secret, which the server shows this once. */
export interface CreatedToken {
    token: AccessToken;
    secret: string;
}

/**
 * The personal access tokens scripts and agents act with instead of signing
 * in: a card that lists them, makes one in a dialog that then shows its
 * secret once, and revokes one after a confirmation. Revoking says how it
 * went in a toast, so it stands under a `ToastProvider`.
 *
 * The card knows no transport: the app reads the tokens and hands them over,
 * and making and revoking are its acts, whose promises the card waits on. A
 * failed act is said in the app's words where it gives `failureOf`.
 */
export function AccessTokens({
    tokens,
    notice,
    failureOf,
    onCreate,
    onRevoke,
}: {
    /** The tokens, or nothing while they are read. */
    tokens?: readonly AccessToken[];
    /** A failure said in place of the list, such as tokens that could not be read. */
    notice?: ReactNode;
    failureOf?: FailureOf;
    /** Makes a token. The card shows its secret once the promise is kept. */
    onCreate: (input: {
        name: string;
        readOnly: boolean;
    }) => Promise<CreatedToken>;
    /**
     * Revokes a token. The card closes its confirmation once the promise is
     * kept, and the app's next `tokens` leave it out.
     */
    onRevoke: (token: AccessToken) => Promise<unknown>;
}) {
    const words = useAccessWords();
    const toast = useToast();
    const say = useSayFailure(failureOf);
    const [creating, setCreating] = useState(false);
    // The token asked about stays while its confirmation leaves, so the
    // dialog keeps its words. A revoked token's row goes, now or with the
    // app's next tokens, so the focus goes to the card's own action; a
    // confirmation left without a revoke hands it back to the row.
    const [revoking, setRevoking] = useState<AccessToken>();
    const [confirming, setConfirming] = useState(false);
    const opener = useRef<HTMLElement | null>(null);
    const revoked = useRef(false);
    // By id, since a ref reaches no element through a component on Preact.
    const newToken = useId();

    return (
        <>
            <Card>
                <CardHead
                    title={words.tokens}
                    aside={<Count>{tokens?.length}</Count>}
                    description={words.tokensAbout}
                >
                    <Button
                        id={newToken}
                        variant="primary"
                        onClick={() => setCreating(true)}
                    >
                        <Plus aria-hidden="true" className="size-4" />
                        {words.newToken}
                    </Button>
                </CardHead>
                {isContent(notice) ? (
                    <CardBody>
                        <Notice tone="danger" title={notice} />
                    </CardBody>
                ) : tokens === undefined ? (
                    <Nothing>{words.readingTokens}</Nothing>
                ) : (
                    tokens.length === 0 && <Nothing>{words.noTokens}</Nothing>
                )}
                {/* The list takes its scope once the tokens have come, so the
                    ones that load are where it starts and only a new one
                    arrives. */}
                <SettlingRows
                    scope={tokens === undefined ? undefined : "tokens"}
                    marksArrivals
                >
                    {tokens?.map((token) => (
                        <TokenRow
                            key={token.id}
                            token={token}
                            onRevoke={(event) => {
                                opener.current = event.currentTarget;
                                revoked.current = false;
                                setRevoking(token);
                                setConfirming(true);
                            }}
                        />
                    ))}
                </SettlingRows>
            </Card>
            <NewToken
                open={creating}
                onOpenChange={setCreating}
                failureOf={failureOf}
                onCreate={onCreate}
            />
            <ConfirmDialog
                open={confirming}
                onOpenChange={setConfirming}
                title={revoking && words.revokeTitle(revoking.name)}
                description={words.revokeMeans}
                confirmLabel={words.revoke}
                destructive
                finalFocus={() =>
                    revoked.current || !opener.current?.isConnected
                        ? document.getElementById(newToken)
                        : opener.current
                }
                onConfirm={() => {
                    if (revoking === undefined) return;
                    return onRevoke(revoking).then(
                        () => {
                            revoked.current = true;
                            setConfirming(false);
                            toast.show({ text: words.revoked(revoking.name) });
                        },
                        (error: unknown) =>
                            toast.show({
                                text: words.notRevoked(
                                    revoking.name,
                                    say(error),
                                ),
                                sticky: true,
                            }),
                    );
                }}
            />
        </>
    );
}

/**
 * Making a token: its name and reach, then its secret. The dialog keeps its
 * layout and steps from the one to the other in its body, so nothing outside
 * the body changes height. While the token is being made the dialog cannot be
 * left, so its secret is never made unseen.
 */
function NewToken({
    open,
    onOpenChange,
    failureOf,
    onCreate,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    failureOf?: FailureOf;
    onCreate: (input: {
        name: string;
        readOnly: boolean;
    }) => Promise<CreatedToken>;
}) {
    const words = useAccessWords();
    const [name, setName] = useState("");
    const [readOnly, setReadOnly] = useState(false);
    const [created, setCreated] = useState<CreatedToken>();
    const [failure, attempt] = useFailure(failureOf);
    const [busy, wait] = useWaiting();
    // Each opening starts empty, set before the first frame; a closing dialog
    // keeps its words as it leaves.
    const [shown, setShown] = useState(open);
    if (open !== shown) {
        setShown(open);
        if (open) {
            setName("");
            setReadOnly(false);
            setCreated(undefined);
            void attempt(undefined);
        }
    }
    const answered = name.trim() !== "";

    return (
        <DialogRoot open={open} onOpenChange={onOpenChange} busy={busy}>
            <DialogShell open={open} width="30rem">
                <Form
                    onSubmit={() => {
                        if (!answered || created !== undefined) return;
                        return wait(
                            attempt(
                                onCreate({ name: name.trim(), readOnly }).then(
                                    setCreated,
                                ),
                            ),
                        );
                    }}
                >
                    <DialogLayout
                        title={
                            created === undefined
                                ? words.newTokenTitle
                                : words.tokenReady(created.token.name)
                        }
                        description={words.newTokenAbout}
                        actions={
                            created === undefined ? (
                                <>
                                    <DialogCancel disabled={busy} />
                                    <Button
                                        type="submit"
                                        variant="primary"
                                        disabled={!answered}
                                        busy={busy}
                                    >
                                        {words.createToken}
                                    </Button>
                                </>
                            ) : (
                                <Dialog.Close
                                    render={
                                        <Button variant="primary">
                                            {words.finish}
                                        </Button>
                                    }
                                />
                            )
                        }
                    >
                        <Swap
                            view={created === undefined ? "form" : "secret"}
                            stepped
                        >
                            {created === undefined ? (
                                <div className="flex flex-col gap-4">
                                    <TextField
                                        label={words.tokenName}
                                        hint={words.tokenNameHint}
                                        name="name"
                                        value={name}
                                        required
                                        autoFocus
                                        placeholder={words.tokenNamePlaceholder}
                                        onChange={(event) =>
                                            setName(event.target.value)
                                        }
                                    />
                                    <Checkbox
                                        checked={readOnly}
                                        onCheckedChange={setReadOnly}
                                    >
                                        <span className="grid">
                                            {words.readOnly}
                                            <span className="text-xs text-text-secondary">
                                                {words.readOnlyMeans}
                                            </span>
                                        </span>
                                    </Checkbox>
                                    {failure !== undefined && (
                                        <Notice tone="danger" title={failure} />
                                    )}
                                </div>
                            ) : (
                                <ShownOnce
                                    title={words.token}
                                    description={
                                        <>
                                            {words.giveToken}{" "}
                                            {created.token.readOnly
                                                ? words.readOnlyMeans
                                                : words.fullAccessMeans}
                                        </>
                                    }
                                    label={words.tokenSecret}
                                    secret={created.secret}
                                    copyLabel={words.copyToken}
                                />
                            )}
                        </Swap>
                    </DialogLayout>
                </Form>
            </DialogShell>
        </DialogRoot>
    );
}

function TokenRow({
    token,
    onRevoke,
}: {
    token: AccessToken;
    onRevoke: (event: MouseEvent<HTMLButtonElement>) => void;
}) {
    const words = useAccessWords();
    return (
        <SettingRow
            title={
                <span className="flex flex-wrap items-center gap-2">
                    <span className="min-w-0">{token.name}</span>
                    <ExplainedStatus
                        description={
                            token.readOnly
                                ? words.readOnlyMeans
                                : words.fullAccessMeans
                        }
                    >
                        {token.readOnly ? words.readOnly : words.fullAccess}
                    </ExplainedStatus>
                </span>
            }
            description={words.tokenUse(
                words.ago(token.createdAt),
                token.lastUsedAt ? words.ago(token.lastUsedAt) : undefined,
            )}
        >
            <Button
                variant="destructive"
                aria-label={words.revokeToken(token.name)}
                onClick={onRevoke}
            >
                {words.revoke}
            </Button>
        </SettingRow>
    );
}
