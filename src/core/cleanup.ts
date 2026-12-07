export type CleanupFailure = { label: string; error: unknown };

type Undo = { label: string; undo: () => Promise<unknown> };

/** What a scenario has to undo when it ends. API Clients register an undo for what they create. */
export class Cleanup {
  private readonly pending: Undo[] = [];

  /** Remembers `undo` for later; `label` names it if it fails, e.g. `remove room 7`. */
  defer(label: string, undo: () => Promise<unknown>): void {
    this.pending.push({ label, undo });
  }

  /** Runs the pending undos, newest first. A failure does not stop the rest. */
  async run(): Promise<CleanupFailure[]> {
    const failures: CleanupFailure[] = [];
    for (let next = this.pending.pop(); next; next = this.pending.pop()) {
      try {
        await next.undo();
      } catch (error) {
        failures.push({ label: next.label, error });
      }
    }
    return failures;
  }
}
