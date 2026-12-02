import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import { Separator } from "./Separator";

it("renders an accessible horizontal separator by default", () => {
    render(<Separator />);

    const separator = screen.getByRole("separator");
    expect(separator).toHaveAttribute("data-orientation", "horizontal");
});

it("renders a vertical separator when asked", () => {
    render(<Separator orientation="vertical" />);

    const separator = screen.getByRole("separator");
    expect(separator).toHaveAttribute("data-orientation", "vertical");
});

it("renders a centred label with decorative flanking rules", () => {
    render(<Separator>or</Separator>);

    expect(screen.getByText("or")).toBeInTheDocument();
    expect(screen.queryAllByRole("separator")).toHaveLength(0);
});

it("falls back to an unlabelled separator when children are nothing", () => {
    const { container, rerender } = render(<Separator />);
    const plain = container.innerHTML;
    const shown = false as boolean;

    rerender(<Separator>{shown && "or"}</Separator>);
    expect(container.innerHTML).toBe(plain);
});
