"use client";

import { useEffect, useRef, useState } from "react";

export type OutlineState = "idle" | "updating" | "saving" | "saved" | "error";
export type CommentType = "positive" | "negative";
type Values = Record<CommentType, string>;

const TYPES: CommentType[] = ["positive", "negative"];

export function useDriverComments({ initial, onSave }: {
    initial: Partial<Values>;
    onSave: (type: CommentType, text: string) => Promise<{ error: any }>;
}) {
    const start: Values = {
        positive: initial.positive ?? "",
        negative: initial.negative ?? "",
    };

    const [draft, setDraft] = useState<Values>(start);
    const [saved, setSaved] = useState<Values>(start);
    const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">(
        "idle",
    );
    const resetRef = useRef<ReturnType<typeof setTimeout> | undefined>(
        undefined,
    );

    const dirtyTypes = TYPES.filter((t) => draft[t].trim() !== saved[t].trim());
    const isDirty = dirtyTypes.length > 0;

    const setField = (type: CommentType, value: string) => {
        clearTimeout(resetRef.current);
        setDraft((d) => ({ ...d, [type]: value }));
        if (status !== "saving") setStatus("idle");
    };

    const save = async () => {
        if (!isDirty || status === "saving") return;
        clearTimeout(resetRef.current);
        setStatus("saving");

        const results = await Promise.all(
            dirtyTypes.map(async (type) => {
                const value = draft[type].trim();
                try {
                    const { error } = await onSave(type, value);
                    return { type, value, ok: !error };
                } catch {
                    return { type, value, ok: false };
                }
            }),
        );

        // Commit only what actually succeeded, so a partial failure keeps the rest dirty
        const succeeded = results.filter((r) => r.ok);
        setSaved((s) => {
            const next = { ...s };
            succeeded.forEach((r) => (next[r.type] = r.value));
            return next;
        });
        setDraft((d) => {
            const next = { ...d };
            succeeded.forEach((r) => (next[r.type] = r.value)); // also stores the trimmed text
            return next;
        });

        if (succeeded.length === results.length) {
            setStatus("saved");
            resetRef.current = setTimeout(() => setStatus("idle"), 1800);
        } else {
            setStatus("error");
        }
    };

    const discard = () => {
        setDraft(saved);
        setStatus("idle");
    };

    useEffect(() => () => clearTimeout(resetRef.current), []);

    const outlineState: OutlineState = status === "saving"
        ? "saving"
        : status === "error"
        ? "error"
        : isDirty
        ? "updating"
        : status === "saved"
        ? "saved"
        : "idle";

    return {
        draft,
        saved,
        isDirty,
        outlineState,
        setField,
        save,
        discard,
        isSaving: status === "saving",
    };
}
