import type { EnvironmentId } from "@t3tools/contracts/baseSchemas";
import type { WorktreeManager } from "@t3tools/contracts/environment";
import * as Atom from "effect/reactivity/Atom";

import type { createSourceControlEnvironmentAtoms } from "./sourceControl.ts";

export const WORKTREE_MANAGER_LABELS: Record<WorktreeManager, string> = {
  git: "Git",
  worktrunk: "Worktrunk",
  twig: "Twig",
  clove: "Clove",
  "git-cow": "git-cow",
};

/** The environments, out of the given ones, whose server could not find `wt`. */
export function createWorktrunkMissingAtom({
  discovery,
}: Pick<ReturnType<typeof createSourceControlEnvironmentAtoms>, "discovery">) {
  const byIds = Atom.family((key: string) =>
    Atom.make((get) =>
      (key === "" ? [] : (key.split("\n") as EnvironmentId[])).filter((environmentId) => {
        const result = get(discovery({ environmentId, input: {} }));
        return result._tag === "Success" && result.value.worktrunkAvailable === false;
      }),
    ).pipe(Atom.withLabel(`worktrunk-missing:${key}`)),
  );
  return (environmentIds: ReadonlyArray<EnvironmentId>) => byIds(environmentIds.join("\n"));
}
