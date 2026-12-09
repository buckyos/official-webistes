// Minimal assertions, so the tests add nothing to the app's lockfile or vendor directory.

export function assert(cond: unknown, msg = "assertion failed"): asserts cond {
  if (!cond) throw new Error(msg);
}

export function assertEquals(actual: unknown, expected: unknown, msg?: string) {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a !== e) throw new Error(`${msg ? `${msg}: ` : ""}expected ${e}, got ${a}`);
}

export function assertMatch(actual: string, re: RegExp) {
  if (typeof actual !== "string" || !re.test(actual)) throw new Error(`expected ${JSON.stringify(actual)} to match ${re}`);
}
