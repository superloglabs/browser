import { describe, expect, it } from "vitest";
import { toException } from "./exception.js";

function makeError(message: string, cause?: Error): Error {
  const error = new Error(message, { cause });
  error.stack = `Error: ${message}`;
  return error;
}

describe("toException", () => {
  it("prints each nested cause once", () => {
    const error = makeError("outer", makeError("middle", makeError("inner")));

    expect(toException(error).stacktrace).toBe(
      "Error: outer\nCaused by: Error: middle\nCaused by: Error: inner",
    );
  });

  it("stops walking when an error appears twice", () => {
    const outer = makeError("outer");
    const inner = makeError("inner", outer);
    outer.cause = inner;

    expect(toException(outer).stacktrace).toBe("Error: outer\nCaused by: Error: inner");
  });

  it("limits the whole stack to five causes", () => {
    let error = makeError("level 6");
    for (let level = 5; level >= 0; level--) {
      error = makeError(`level ${level}`, error);
    }

    const stack = toException(error).stacktrace;
    expect(stack?.match(/Caused by:/g)).toHaveLength(5);
    expect(stack).toContain("level 5");
    expect(stack).not.toContain("level 6");
  });
});
