import { type Ref, useEffect, useRef, useState } from "react";

import { classes } from "../foundation/classes";
import { CONTROL_CLASS } from "./Field";

/** How long typing pauses before what was typed is handed on. */
const SETTLE_MS = 250;

/**
 * A box that narrows a list, holding what is typed and handing it on once
 * typing pauses.
 *
 * The buffer is the point: a search that answers on every keystroke re-runs
 * whatever reads it a dozen times for one word, and where that answer changes
 * the page (a count, a chip, a row of results), it changes it under the
 * cursor. What is held is replaced whenever the value arrives from elsewhere,
 * so a cleared filter or a followed link still shows in the box.
 */
export function SearchField({
    label,
    value,
    onValueChange,
    onSubmit,
    placeholder,
    className = "",
    ref,
}: {
    /** The control's accessible name. Search boxes carry no visible label. */
    label: string;
    value: string;
    onValueChange: (value: string) => void;
    /**
     * Enter was pressed: what is typed is handed on at once, and then to
     * this as well, for a list that can do more with a finished search.
     */
    onSubmit?: (value: string) => void;
    placeholder?: string;
    className?: string;
    ref?: Ref<HTMLInputElement>;
}) {
    const [typed, setTyped] = useState(value);
    const settle = useRef(onValueChange);
    settle.current = onValueChange;
    // What this box last handed on. The value comes back through the props a
    // render later, and taking that echo as news would put it back in the box
    // over whatever has been typed since.
    const handedOn = useRef(value);
    // What was typed last waits here to be handed on. More typing, Enter and a
    // value from elsewhere each end the wait, so nothing is handed on twice.
    const waiting = useRef<ReturnType<typeof setTimeout>>(undefined);

    const handOn = (text: string) => {
        clearTimeout(waiting.current);
        if (text === handedOn.current) return;
        handedOn.current = text;
        settle.current(text);
    };

    useEffect(() => {
        if (value === handedOn.current) return;
        clearTimeout(waiting.current);
        handedOn.current = value;
        setTyped(value);
    }, [value]);

    useEffect(() => () => clearTimeout(waiting.current), []);

    return (
        <input
            ref={ref}
            aria-label={label}
            className={classes(
                CONTROL_CLASS,
                "placeholder:text-text-muted",
                className,
            )}
            placeholder={placeholder}
            value={typed}
            onChange={(event) => {
                const text = event.target.value;
                setTyped(text);
                clearTimeout(waiting.current);
                waiting.current = setTimeout(() => handOn(text), SETTLE_MS);
            }}
            onKeyDown={(event) => {
                // Enter that ends a word in an input method is not a search.
                if (event.key !== "Enter" || event.nativeEvent.isComposing)
                    return;
                handOn(typed);
                onSubmit?.(typed);
            }}
        />
    );
}
