// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { type CommentType, useDriverComments } from "./useDriverComments";

const RESET = 1800;

type SaveFn = (type: CommentType, text: string) => Promise<{ error: any }>;

const deferred = <T>() => {
    let resolve!: (v: T) => void;
    const promise = new Promise<T>((r) => (resolve = r));
    return { promise, resolve };
};

const setup = (
    initial: { positive?: string; negative?: string } = {},
    onSave: SaveFn = vi.fn().mockResolvedValue({ error: null }),
) => {
    const hook = renderHook(
        (props: { initial: typeof initial }) =>
            useDriverComments({ initial: props.initial, onSave }),
        { initialProps: { initial } },
    );
    return { ...hook, onSave: onSave as ReturnType<typeof vi.fn> };
};

type Hook = ReturnType<typeof setup>["result"];

// Edits and saves must happen in separate act() calls: save() reads the draft
// from the render it was created in, so it needs a re-render after each edit.
const edit = (result: Hook, type: CommentType, value: string) =>
    act(() => result.current.setField(type, value));

const save = (result: Hook) =>
    act(async () => {
        await result.current.save();
    });

const advance = (ms: number) =>
    act(async () => {
        await vi.advanceTimersByTimeAsync(ms);
    });

beforeEach(() => {
    vi.useFakeTimers();
});

afterEach(() => {
    vi.useRealTimers();
});

describe("useDriverComments: initial state", () => {
    it("starts with the initial comments, clean and idle", () => {
        const { result } = setup({
            positive: "Great pace",
            negative: "Late braking",
        });
        expect(result.current.draft).toEqual({
            positive: "Great pace",
            negative: "Late braking",
        });
        expect(result.current.saved).toEqual({
            positive: "Great pace",
            negative: "Late braking",
        });
        expect(result.current.isDirty).toBe(false);
        expect(result.current.outlineState).toBe("idle");
        expect(result.current.isSaving).toBe(false);
    });

    it("defaults missing comments to empty strings", () => {
        const { result } = setup({});
        expect(result.current.draft).toEqual({ positive: "", negative: "" });
    });

    it("works when only one comment exists", () => {
        const { result } = setup({ positive: "Nice" });
        expect(result.current.draft).toEqual({
            positive: "Nice",
            negative: "",
        });
    });

    it("ignores later changes to the initial prop", () => {
        const { result, rerender } = setup({ positive: "Old" });
        rerender({ initial: { positive: "New" } });
        expect(result.current.draft.positive).toBe("Old");
        expect(result.current.saved.positive).toBe("Old");
    });
});

describe("useDriverComments: setField and dirty tracking", () => {
    it("updates the draft but not the saved value", () => {
        const { result } = setup({ positive: "Old" });
        edit(result, "positive", "Newer");
        expect(result.current.draft.positive).toBe("Newer");
        expect(result.current.saved.positive).toBe("Old");
    });

    it("becomes dirty and reports 'updating'", () => {
        const { result } = setup();
        edit(result, "negative", "Crashed");
        expect(result.current.isDirty).toBe(true);
        expect(result.current.outlineState).toBe("updating");
    });

    it("only changes the field that was edited", () => {
        const { result } = setup({ positive: "A", negative: "B" });
        edit(result, "positive", "A2");
        expect(result.current.draft).toEqual({ positive: "A2", negative: "B" });
    });

    it("is not dirty again when the text is changed back", () => {
        const { result } = setup({ positive: "Same" });
        edit(result, "positive", "Different");
        edit(result, "positive", "Same");
        expect(result.current.isDirty).toBe(false);
        expect(result.current.outlineState).toBe("idle");
    });

    it("ignores whitespace-only differences", () => {
        const { result } = setup({ positive: "Hello" });
        edit(result, "positive", "  Hello  ");
        expect(result.current.isDirty).toBe(false);
    });

    it("does not treat whitespace in an empty field as a change", () => {
        const { result } = setup();
        edit(result, "positive", "    ");
        expect(result.current.isDirty).toBe(false);
    });

    it("treats clearing an existing comment as a change", () => {
        const { result } = setup({ positive: "Hello" });
        edit(result, "positive", "");
        expect(result.current.isDirty).toBe(true);
    });
});

describe("useDriverComments: save", () => {
    it("does nothing when there are no changes", async () => {
        const { result, onSave } = setup({ positive: "Hello" });
        await save(result);
        expect(onSave).not.toHaveBeenCalled();
        expect(result.current.outlineState).toBe("idle");
    });

    it("saves only the field that changed", async () => {
        const { result, onSave } = setup({ positive: "A", negative: "B" });
        edit(result, "negative", "B2");
        await save(result);
        expect(onSave).toHaveBeenCalledTimes(1);
        expect(onSave).toHaveBeenCalledWith("negative", "B2");
    });

    it("saves both fields when both changed", async () => {
        const { result, onSave } = setup();
        edit(result, "positive", "Good");
        edit(result, "negative", "Bad");
        await save(result);
        expect(onSave).toHaveBeenCalledTimes(2);
        expect(onSave).toHaveBeenCalledWith("positive", "Good");
        expect(onSave).toHaveBeenCalledWith("negative", "Bad");
    });

    it("sends the trimmed text and stores it in the draft", async () => {
        const { result, onSave } = setup();
        edit(result, "positive", "  Hello  ");
        await save(result);
        expect(onSave).toHaveBeenCalledWith("positive", "Hello");
        expect(result.current.draft.positive).toBe("Hello");
        expect(result.current.saved.positive).toBe("Hello");
    });

    it("sends an empty string when a saved comment is cleared", async () => {
        const { result, onSave } = setup({ positive: "Hello" });
        edit(result, "positive", "");
        await save(result);
        expect(onSave).toHaveBeenCalledWith("positive", "");
        expect(result.current.saved.positive).toBe("");
        expect(result.current.isDirty).toBe(false);
    });

    it("starts both requests before either finishes", async () => {
        const first = deferred<{ error: any }>();
        const second = deferred<{ error: any }>();
        const onSave = vi.fn()
            .mockReturnValueOnce(first.promise)
            .mockReturnValueOnce(second.promise);
        const { result } = setup({}, onSave);

        edit(result, "positive", "Good");
        edit(result, "negative", "Bad");
        act(() => void result.current.save());

        expect(onSave).toHaveBeenCalledTimes(2);

        await act(async () => {
            first.resolve({ error: null });
            second.resolve({ error: null });
        });
    });

    it("is 'saving' while in flight and 'saved' afterwards", async () => {
        const d = deferred<{ error: any }>();
        const { result } = setup({}, vi.fn().mockReturnValue(d.promise));
        edit(result, "positive", "Good");

        act(() => void result.current.save());
        expect(result.current.isSaving).toBe(true);
        expect(result.current.outlineState).toBe("saving");

        await act(async () => d.resolve({ error: null }));
        expect(result.current.isSaving).toBe(false);
        expect(result.current.outlineState).toBe("saved");
    });

    it("ignores a second save while one is in flight", async () => {
        const d = deferred<{ error: any }>();
        const { result, onSave } = setup(
            {},
            vi.fn().mockReturnValue(d.promise),
        );
        edit(result, "positive", "Good");

        act(() => void result.current.save());
        act(() => void result.current.save()); // after a re-render, like a real double click
        expect(onSave).toHaveBeenCalledTimes(1);

        await act(async () => d.resolve({ error: null }));
    });

    it("goes back to idle 1.8s after a successful save", async () => {
        const { result } = setup();
        edit(result, "positive", "Good");
        await save(result);
        expect(result.current.outlineState).toBe("saved");

        await advance(RESET - 1);
        expect(result.current.outlineState).toBe("saved");
        await advance(1);
        expect(result.current.outlineState).toBe("idle");
    });

    it("cancels the idle reset when the user edits again", async () => {
        const { result } = setup();
        edit(result, "positive", "Good");
        await save(result);
        await advance(1000);

        edit(result, "positive", "Better");
        await advance(1500); // the old reset would have fired by now
        expect(result.current.outlineState).toBe("updating");
    });
});

describe("useDriverComments: errors", () => {
    it("reports 'error' and stays dirty when onSave returns an error", async () => {
        const { result } = setup(
            {},
            vi.fn().mockResolvedValue({ error: "nope" }),
        );
        edit(result, "positive", "Good");
        await save(result);

        expect(result.current.outlineState).toBe("error");
        expect(result.current.isDirty).toBe(true);
        expect(result.current.saved.positive).toBe("");
        expect(result.current.draft.positive).toBe("Good");
    });

    it("reports 'error' when onSave rejects", async () => {
        const { result } = setup(
            {},
            vi.fn().mockRejectedValue(new Error("network")),
        );
        edit(result, "positive", "Good");
        await save(result);

        expect(result.current.outlineState).toBe("error");
        expect(result.current.isSaving).toBe(false);
        expect(result.current.isDirty).toBe(true);
    });

    it("keeps the text the user typed after a failure", async () => {
        const { result } = setup(
            { positive: "Old" },
            vi.fn().mockResolvedValue({ error: "x" }),
        );
        edit(result, "positive", "Rewritten");
        await save(result);
        expect(result.current.draft.positive).toBe("Rewritten");
        expect(result.current.saved.positive).toBe("Old");
    });

    it("does not reset the error state on a timer", async () => {
        const { result } = setup({}, vi.fn().mockResolvedValue({ error: "x" }));
        edit(result, "positive", "Good");
        await save(result);
        await advance(RESET * 3);
        expect(result.current.outlineState).toBe("error");
    });

    it("leaves 'error' as soon as the user edits again", async () => {
        const { result } = setup({}, vi.fn().mockResolvedValue({ error: "x" }));
        edit(result, "positive", "Good");
        await save(result);

        edit(result, "positive", "Good!");
        expect(result.current.outlineState).toBe("updating");
    });

    it("recovers when a retry succeeds", async () => {
        const onSave = vi.fn()
            .mockResolvedValueOnce({ error: "x" })
            .mockResolvedValueOnce({ error: null });
        const { result } = setup({}, onSave);

        edit(result, "positive", "Good");
        await save(result);
        await save(result);

        expect(result.current.outlineState).toBe("saved");
        expect(result.current.isDirty).toBe(false);
        expect(result.current.saved.positive).toBe("Good");
    });
});

describe("useDriverComments: partial failure", () => {
    const positiveOkNegativeFails: SaveFn = async (type) => ({
        error: type === "positive" ? null : "x",
    });

    it("commits the field that succeeded and keeps the other dirty", async () => {
        const { result } = setup({}, vi.fn(positiveOkNegativeFails));
        edit(result, "positive", "Good");
        edit(result, "negative", "Bad");
        await save(result);

        expect(result.current.saved).toEqual({
            positive: "Good",
            negative: "",
        });
        expect(result.current.draft).toEqual({
            positive: "Good",
            negative: "Bad",
        });
        expect(result.current.isDirty).toBe(true);
        expect(result.current.outlineState).toBe("error");
    });

    it("retries only the field that failed", async () => {
        const onSave = vi.fn(positiveOkNegativeFails);
        const { result } = setup({}, onSave);
        edit(result, "positive", "Good");
        edit(result, "negative", "Bad");
        await save(result);

        onSave.mockClear();
        onSave.mockResolvedValue({ error: null });
        await save(result);

        expect(onSave).toHaveBeenCalledTimes(1);
        expect(onSave).toHaveBeenCalledWith("negative", "Bad");
        expect(result.current.outlineState).toBe("saved");
        expect(result.current.isDirty).toBe(false);
    });

    it("lets discard drop only the field that failed", async () => {
        const { result } = setup({}, vi.fn(positiveOkNegativeFails));
        edit(result, "positive", "Good");
        edit(result, "negative", "Bad");
        await save(result);

        act(() => result.current.discard());
        expect(result.current.draft).toEqual({
            positive: "Good",
            negative: "",
        });
        expect(result.current.isDirty).toBe(false);
    });
});

describe("useDriverComments: discard", () => {
    it("restores the saved text and goes idle", () => {
        const { result } = setup({ positive: "Saved", negative: "Also saved" });
        edit(result, "positive", "Changed");
        edit(result, "negative", "");

        act(() => result.current.discard());
        expect(result.current.draft).toEqual({
            positive: "Saved",
            negative: "Also saved",
        });
        expect(result.current.isDirty).toBe(false);
        expect(result.current.outlineState).toBe("idle");
    });

    it("clears the error state", async () => {
        const { result } = setup({}, vi.fn().mockResolvedValue({ error: "x" }));
        edit(result, "positive", "Good");
        await save(result);
        expect(result.current.outlineState).toBe("error");

        act(() => result.current.discard());
        expect(result.current.outlineState).toBe("idle");
    });

    it("discards back to the last saved text, not the page-load text", async () => {
        const { result } = setup({ positive: "Original" });
        edit(result, "positive", "Saved once");
        await save(result);

        edit(result, "positive", "Never saved");
        act(() => result.current.discard());
        expect(result.current.draft.positive).toBe("Saved once");
    });
});

describe("useDriverComments: unmount", () => {
    it("does not throw when the reset timer fires after unmount", async () => {
        const { result, unmount } = setup();
        edit(result, "positive", "Good");
        await save(result);
        unmount();
        await expect(advance(RESET * 2)).resolves.not.toThrow();
    });
});
