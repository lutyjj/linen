import { m } from "motion/react";
import type { ComponentProps, ReactNode } from "react";

import { classes } from "../foundation/classes";
import { isContent } from "../foundation/slot";
import { arrive } from "../motion/arrive";
import { SCREEN_TITLE_CLASS } from "./column";

/**
 * The frame a screen outside the shell stands in, such as signing in, setup,
 * or a service that does not answer: the wordmark and tagline over a narrow
 * centred column, clear of the status bar and the device's safe edges.
 *
 * The column centres vertically while it fits in the viewport and scrolls
 * from the top once it does not, keeping the head of the form reachable
 * in a short window.
 */
export function Standalone({
    wordmark,
    description,
    footer,
    className,
    children,
    ...props
}: ComponentProps<"main"> & {
    /** The product's name or mark, set in the display face at the head of the column. */
    wordmark?: ReactNode;
    /** A short line under the wordmark, saying what the app is. */
    description?: ReactNode;
    /** Quiet links or a note under the column's content. */
    footer?: ReactNode;
}) {
    const hasWordmark = isContent(wordmark);
    const hasDescription = isContent(description);
    const hasHeader = hasWordmark || hasDescription;
    const hasFooter = isContent(footer);

    return (
        <main
            {...props}
            className={classes(
                "flex min-h-dvh bg-bg pt-[calc(var(--inset-top)+--spacing(6))] pr-[calc(env(safe-area-inset-right)+--spacing(4))] pb-[calc(env(safe-area-inset-bottom)+--spacing(6))] pl-[calc(env(safe-area-inset-left)+--spacing(4))]",
                className,
            )}
        >
            <div className="m-auto flex w-full max-w-sm flex-col gap-4">
                {hasHeader && (
                    <m.header {...arrive()}>
                        {hasWordmark && (
                            <h1 className={SCREEN_TITLE_CLASS}>{wordmark}</h1>
                        )}
                        {hasDescription && (
                            <p className="text-sm text-text-secondary">
                                {description}
                            </p>
                        )}
                    </m.header>
                )}
                <m.div
                    {...arrive(hasHeader ? 1 : 0)}
                    className="flex flex-col gap-4"
                >
                    {children}
                </m.div>
                {hasFooter && (
                    <m.footer
                        {...arrive(hasHeader ? 2 : 1)}
                        className="text-center text-xs text-text-muted"
                    >
                        {footer}
                    </m.footer>
                )}
            </div>
        </main>
    );
}
