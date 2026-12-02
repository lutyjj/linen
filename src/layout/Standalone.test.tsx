import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import { Card, CardBody, CardHead } from "./Card";
import { Standalone } from "./Standalone";

it("renders a main landmark with wordmark heading, description, content and footer", () => {
    render(
        <Standalone
            wordmark="Atlas"
            description="Scheduled exports."
            footer="Need help?"
        >
            <Card>
                <CardHead title="Sign in" />
                <CardBody>
                    <p>Body</p>
                </CardBody>
            </Card>
        </Standalone>,
    );

    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(
        screen.getByRole("heading", { level: 1, name: "Atlas" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Scheduled exports.")).toBeInTheDocument();
    expect(
        screen.getByRole("heading", { level: 2, name: "Sign in" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Need help?")).toBeInTheDocument();
});

it("draws no header or footer when optional slots receive nothing", () => {
    const { container, rerender } = render(
        <Standalone>
            <p>Only content</p>
        </Standalone>,
    );
    const bare = container.innerHTML;
    expect(container.querySelector("header")).toBeNull();
    expect(container.querySelector("footer")).toBeNull();

    const shown = false as boolean;
    rerender(
        <Standalone wordmark={shown && "Atlas"} description={""} footer={null}>
            <p>Only content</p>
        </Standalone>,
    );
    expect(container.innerHTML).toBe(bare);
});

it("renders a description without an empty heading when wordmark is omitted", () => {
    const { container } = render(
        <Standalone description="Scheduled exports.">
            <p>Body</p>
        </Standalone>,
    );

    expect(container.querySelector("header")).not.toBeNull();
    expect(container.querySelector("h1")).toBeNull();
    expect(screen.getByText("Scheduled exports.")).toBeInTheDocument();
});

it("forwards native main attributes", () => {
    render(
        <Standalone aria-label="Sign in" className="min-h-0">
            <p>Body</p>
        </Standalone>,
    );

    const main = screen.getByRole("main", { name: "Sign in" });
    expect(main).toHaveClass("min-h-0");
});
