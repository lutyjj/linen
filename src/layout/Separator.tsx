import { Separator as BaseSeparator } from "@base-ui/react/separator";
import type { ComponentProps, ReactNode } from "react";

import { classes } from "../foundation/classes";
import { isContent } from "../foundation/slot";

/**
 * A hairline parting two things in a flow, such as a password form and a
 * single sign-on button, or two groups of links in a bar.
 *
 * Without children it is Base UI's accessible `Separator`, horizontal or
 * vertical. With children it draws the words centred between two horizontal
 * hairlines, keeping the rules decorative so assistive technology reads the
 * label once.
 */
export function Separator({
    orientation = "horizontal",
    className,
    children,
    ...props
}: Omit<ComponentProps<"div">, "children"> &
    (
        | { orientation?: "horizontal"; children?: ReactNode }
        | { orientation: "vertical"; children?: never }
    )) {
    if (isContent(children)) {
        return (
            <div
                {...props}
                className={classes(
                    "flex items-center gap-2 text-sm text-text-muted",
                    className,
                )}
            >
                <BaseSeparator
                    aria-hidden="true"
                    className="min-w-4 flex-1 border-t border-border"
                />
                <span className="min-w-0">{children}</span>
                <BaseSeparator
                    aria-hidden="true"
                    className="min-w-4 flex-1 border-t border-border"
                />
            </div>
        );
    }
    return (
        <BaseSeparator
            {...props}
            orientation={orientation}
            className={classes(
                "shrink-0 border-border",
                orientation === "vertical"
                    ? "self-stretch border-l"
                    : "w-full border-t",
                className,
            )}
        />
    );
}
