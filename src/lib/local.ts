import "server-only";
import { closeSync, mkdirSync, openSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { initialContent, publicProjection, type Revision } from "./content";
import { localFixtures } from "./local-fixtures";

const testId = process.env.PORTFOLIO_TEST ?? "";
export const localDir = join(process.cwd(), ".portfolio-local", /^[a-f0-9-]{36}$/.test(testId) ? "test-" + testId : "data");
const stateFile = join(localDir, "state.json");
type LocalState = Revision & { sessions: Record<string, number>; limits: Record<string, { expires: number; count: number }> };

export function localRead(): LocalState {
  try {
    return JSON.parse(readFileSync(stateFile, "utf8")) as LocalState;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    return { version: 0, draft: localFixtures, published: publicProjection(initialContent), sessions: {}, limits: {} };
  }
}

export function localUpdate<T>(change: (state: LocalState) => T): T {
  mkdirSync(localDir, { recursive: true });
  const lock = join(localDir, "write.lock");
  const temp = join(localDir, randomUUID() + ".tmp");
  const descriptor = openSync(lock, "wx");
  try {
    const state = localRead();
    const result = change(state);
    writeFileSync(temp, JSON.stringify(state), { flag: "wx", mode: 0o600 });
    renameSync(temp, stateFile);
    return result;
  } finally {
    closeSync(descriptor);
    rmSync(temp, { force: true });
    rmSync(lock, { force: true });
  }
}
