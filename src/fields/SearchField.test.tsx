import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SearchField } from "./SearchField";

describe("a search box", () => {
    afterEach(() => vi.useRealTimers());

    function setup(value = "") {
        vi.useFakeTimers({
            toFake: ["setTimeout", "clearTimeout"],
            shouldAdvanceTime: true,
        });
        const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
        const onChange = vi.fn();
        const onSubmit = vi.fn();
        const view = render(
            <SearchField
                label="Search"
                value={value}
                onValueChange={onChange}
                onSubmit={onSubmit}
            />,
        );
        return {
            user,
            onChange,
            onSubmit,
            view,
            box: screen.getByRole("textbox", { name: "Search" }),
        };
    }

    it("hands on what is typed once typing pauses, once", async () => {
        const { user, onChange, box } = setup();
        await user.type(box, "atl");
        expect(onChange).not.toHaveBeenCalled();
        act(() => {
            vi.advanceTimersByTime(250);
        });
        expect(onChange).toHaveBeenCalledOnce();
        expect(onChange).toHaveBeenCalledWith("atl");
    });

    it("keeps what is typed when its own value comes back", async () => {
        const { user, box, view } = setup();
        await user.type(box, "a");
        act(() => {
            vi.advanceTimersByTime(250);
        });
        await user.type(box, "tl");
        view.rerender(
            <SearchField
                label="Search"
                value="a"
                onValueChange={() => undefined}
            />,
        );
        expect(box).toHaveValue("atl");
    });

    it("shows a value cleared elsewhere", async () => {
        const { user, box, view } = setup();
        await user.type(box, "atl");
        act(() => {
            vi.advanceTimersByTime(250);
        });
        // The owner holds what was handed on, then clears it.
        view.rerender(
            <SearchField
                label="Search"
                value="atl"
                onValueChange={() => undefined}
            />,
        );
        view.rerender(
            <SearchField
                label="Search"
                value=""
                onValueChange={() => undefined}
            />,
        );
        expect(box).toHaveValue("");
    });

    it("drops what is typed for a value from elsewhere", async () => {
        const { user, onChange, box, view } = setup();
        await user.type(box, "atl");
        view.rerender(
            <SearchField
                label="Search"
                value="oslo"
                onValueChange={onChange}
            />,
        );
        act(() => {
            vi.advanceTimersByTime(250);
        });
        expect(box).toHaveValue("oslo");
        expect(onChange).not.toHaveBeenCalled();
    });

    it("hands on at once when Enter is pressed, and not again", async () => {
        const { user, onChange, onSubmit, box } = setup();
        await user.type(box, "atl{Enter}");
        expect(onChange).toHaveBeenCalledWith("atl");
        expect(onSubmit).toHaveBeenCalledWith("atl");
        act(() => {
            vi.advanceTimersByTime(250);
        });
        expect(onChange).toHaveBeenCalledOnce();
    });

    it("hands on at once when nothing else waits for Enter", async () => {
        const { user, onChange, box, view } = setup();
        view.rerender(
            <SearchField label="Search" value="" onValueChange={onChange} />,
        );
        await user.type(box, "atl{Enter}");
        expect(onChange).toHaveBeenCalledWith("atl");
    });

    it("leaves Enter to an input method that is composing a word", async () => {
        const { user, onChange, onSubmit, box } = setup();
        await user.type(box, "あ");
        fireEvent.keyDown(box, { key: "Enter", isComposing: true });
        expect(onChange).not.toHaveBeenCalled();
        expect(onSubmit).not.toHaveBeenCalled();
    });
});
