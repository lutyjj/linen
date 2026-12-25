import { act, render } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, expect, it, vi } from "vitest";

import { MotionProvider } from "../motion/MotionProvider";
import { SettlingItem, SettlingRows } from "../motion/SettlingRows";
import { wornStyles } from "../test/wornStyles";
import { SegmentedControl } from "./SegmentedControl";

// jsdom lays nothing out: each option stands 100px along from the one before
// it and the mark fills its option. What stands above a control, a notice or
// the rows of a list, is 300px tall.
const OPTION = 100;
const ABOVE = 300;
beforeEach(() => {
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(
        function (this: Element) {
            const option = this.closest("[role=radio]");
            const along = [...(option?.parentElement?.children ?? [])]
                .filter((element) => element.role === "radio")
                .indexOf(option as Element);
            const row = this.closest("[data-row]");
            const above =
                row === null
                    ? document.querySelectorAll("[role=note]").length
                    : [...(row.parentElement?.children ?? [])].indexOf(row);
            return new DOMRect(
                Math.max(along, 0) * OPTION,
                above * ABOVE,
                OPTION,
                30,
            );
        },
    );
});
afterEach(() => vi.restoreAllMocks());

const worn = wornStyles();
const stylesOf = (element: Element | null) =>
    (element === null ? undefined : worn.get(element))?.join(" ") ?? "";

// Motion's layout features, which its provider loads once the page has
// drawn: imported here first, so the provider has them within a turn.
beforeAll(() => import("../motion/features"));
const settle = () =>
    act(async () => {
        await new Promise((resolve) => setTimeout(resolve));
    });

function Period({ value }: { value: "day" | "week" }) {
    return (
        <SegmentedControl
            label="Period"
            value={value}
            options={[
                { value: "day", label: "Day" },
                { value: "week", label: "Week" },
            ]}
            onValueChange={() => {}}
        />
    );
}

it("slides the mark within its group while the page moves the group", async () => {
    const control = (value: "day" | "week") => (
        <MotionProvider>
            {value === "week" && <p role="note">Weeks start on Monday.</p>}
            <Period value={value} />
        </MotionProvider>
    );
    const { container, rerender } = render(control("day"));
    await settle();

    rerender(control("week"));
    await settle();
    const mark = stylesOf(
        container.querySelector("[aria-checked=true] > [aria-hidden]"),
    );
    // From the first option's place, on the line the options stand on.
    expect(mark).toContain(`translate3d(-${OPTION}px, 0px, 0px)`);
    expect(mark).not.toContain(`-${ABOVE}px`);
});

it("moves with the row it stands in", async () => {
    const list = (rows: string[]) => (
        <MotionProvider>
            <SettlingRows scope="reports">
                {rows.map((row) => (
                    <SettlingItem key={row} data-row={row}>
                        {row === "Orchard" && <Period value="day" />}
                    </SettlingItem>
                ))}
            </SettlingRows>
        </MotionProvider>
    );
    const { container, rerender } = render(list(["Atlas", "Orchard"]));
    await settle();

    rerender(list(["Orchard"]));
    await settle();
    // The row travels from where it stood, and carries the control.
    expect(stylesOf(container.querySelector("[data-row]"))).toContain(
        `translate3d(0px, ${ABOVE}px, 0px)`,
    );
    expect(
        stylesOf(container.querySelector("[role=radiogroup]")),
    ).not.toContain("translate");
});
