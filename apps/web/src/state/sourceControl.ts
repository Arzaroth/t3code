import { createSourceControlEnvironmentAtoms } from "@t3tools/client-runtime/state/source-control";
import { createMissingWorktreeManagersAtom } from "@t3tools/client-runtime/state/worktree-managers";

import { connectionAtomRuntime } from "../connection/runtime";

export const sourceControlEnvironment = createSourceControlEnvironmentAtoms(connectionAtomRuntime);

export const missingWorktreeManagersAtom =
  createMissingWorktreeManagersAtom(sourceControlEnvironment);
