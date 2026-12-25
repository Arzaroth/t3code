import type { EnvironmentId } from "@t3tools/contracts/baseSchemas";
import type { WorktreeManager } from "@t3tools/contracts/environment";
import type { SourceControlDiscoveryResult } from "@t3tools/contracts/sourceControl";
import * as Atom from "effect/reactivity/Atom";

import type { createSourceControlEnvironmentAtoms } from "./sourceControl.ts";

export const WORKTREE_MANAGER_LABELS: Record<WorktreeManager, string> = {
  git: "Git",
  worktrunk: "Worktrunk",
  twig: "Twig",
  clove: "Clove",
  "git-cow": "git-cow",
};

export const WORKTREE_MANAGERS: ReadonlyArray<WorktreeManager> = [
  "git",
  "worktrunk",
  "twig",
  "clove",
  "git-cow",
];

const MANAGER_TOOLS = [
  { manager: "worktrunk", command: "wt", available: "worktrunkAvailable" },
  { manager: "twig", command: "git twig", available: "twigAvailable" },
  { manager: "clove", command: "clove", available: "cloveAvailable" },
  { manager: "git-cow", command: "git-cow", available: "gitCowAvailable" },
] as const satisfies ReadonlyArray<{
  manager: WorktreeManager;
  command: string;
  available: keyof SourceControlDiscoveryResult;
}>;

/** The managers some of the given environments' servers could not find, with those environments. */
export function createMissingWorktreeManagersAtom({
  discovery,
}: Pick<ReturnType<typeof createSourceControlEnvironmentAtoms>, "discovery">) {
  const byIds = Atom.family((key: string) =>
    Atom.make((get) => {
      const environmentIds = key === "" ? [] : (key.split("\n") as EnvironmentId[]);
      const found = environmentIds.map((environmentId) => ({
        environmentId,
        result: get(discovery({ environmentId, input: {} })),
      }));
      return MANAGER_TOOLS.flatMap(({ manager, command, available }) => {
        const missingOn = found
          .filter(({ result }) => result._tag === "Success" && result.value[available] === false)
          .map(({ environmentId }) => environmentId);
        return missingOn.length === 0
          ? []
          : [{ manager, command, missingOn, everywhere: missingOn.length === found.length }];
      });
    }).pipe(Atom.withLabel(`missing-worktree-managers:${key}`)),
  );
  return (environmentIds: ReadonlyArray<EnvironmentId>) => byIds(environmentIds.join("\n"));
}
