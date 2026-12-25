import { afterEach, beforeEach } from "vitest";

/**
 * Every style an element wears during a test, as Motion writes a transform to
 * carry an element from where it stood to its place. Called once, at the top
 * of a test file.
 */
export function wornStyles() {
    const worn = new Map<Element, string[]>();
    const watch = new MutationObserver((records) => {
        for (const { target, oldValue } of records) {
            if (!(target instanceof Element)) continue;
            const styles = worn.get(target) ?? [];
            styles.push(oldValue ?? "", target.getAttribute("style") ?? "");
            worn.set(target, styles);
        }
    });
    beforeEach(() => {
        worn.clear();
        watch.observe(document.body, {
            subtree: true,
            attributeFilter: ["style"],
            attributeOldValue: true,
        });
    });
    afterEach(() => watch.disconnect());
    return worn as ReadonlyMap<Element, readonly string[]>;
}
