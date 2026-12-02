import { useState } from "react";

import { useAccessWords } from "./words";

/** How a failed act reads: the app's words for its error. */
export type FailureOf = (error: unknown) => string;

/**
 * The app's `failureOf`, or else the words' `failed`: an error's own message
 * is the platform's or the server's, such as "Failed to fetch", not words for
 * the person.
 */
export function useSayFailure(failureOf: FailureOf | undefined): FailureOf {
    const words = useAccessWords();
    return failureOf ?? (() => words.failed);
}

/**
 * The last failure of an act, in words. `attempt` takes what the act returned
 * and forgets the last failure: a promise that fails keeps its reason and goes
 * no further. A promise comes back that settles with the act, kept either way,
 * so a form or dialog waiting on it ends its wait.
 */
export function useFailure(
    failureOf: FailureOf | undefined,
): [
    failure: string | undefined,
    attempt: (answer: void | Promise<unknown>) => void | Promise<void>,
] {
    const say = useSayFailure(failureOf);
    const [failure, setFailure] = useState<string>();
    const attempt = (answer: void | Promise<unknown>) => {
        setFailure(undefined);
        if (!(answer instanceof Promise)) return;
        return answer.then(
            () => undefined,
            (error: unknown) => setFailure(say(error)),
        );
    };
    return [failure, attempt];
}
