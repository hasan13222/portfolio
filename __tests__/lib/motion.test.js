import { CARDS_SCOPE, projectTransitionName, withViewTransition } from "@/lib/motion";

afterEach(() => {
  delete document.startViewTransition;
});

describe("withViewTransition", () => {
  it("runs the update straight away where View Transitions aren't supported", () => {
    const update = jest.fn();
    withViewTransition(update);
    expect(update).toHaveBeenCalledTimes(1);
  });

  it("runs the update inside a View Transition where they are", () => {
    const update = jest.fn();
    document.startViewTransition = jest.fn((callback) => callback());
    withViewTransition(update);
    expect(document.startViewTransition).toHaveBeenCalledTimes(1);
    expect(update).toHaveBeenCalledTimes(1);
  });
  it("puts the scope class on <html> for the length of the transition", async () => {
    let finish;
    const finished = new Promise((resolve) => (finish = resolve));
    document.startViewTransition = jest.fn((callback) => {
      callback();
      return { finished };
    });
    withViewTransition(() => {}, CARDS_SCOPE);
    expect(document.documentElement).toHaveClass(CARDS_SCOPE);
    finish();
    await finished;
    await Promise.resolve();
    expect(document.documentElement).not.toHaveClass(CARDS_SCOPE);
  });

  it("removes the scope class even when the transition is skipped", async () => {
    const finished = Promise.reject(new Error("skipped"));
    document.startViewTransition = jest.fn((callback) => {
      callback();
      return { finished };
    });
    withViewTransition(() => {}, CARDS_SCOPE);
    await finished.catch(() => {});
    await Promise.resolve();
    expect(document.documentElement).not.toHaveClass(CARDS_SCOPE);
  });

  it("adds no class without a scope", () => {
    document.startViewTransition = jest.fn((callback) => callback());
    withViewTransition(() => {});
    expect(document.documentElement.className).toBe("");
  });
});

describe("projectTransitionName", () => {
  it("prefixes the id so a name never starts with a digit", () => {
    expect(projectTransitionName("64f0a1")).toBe("project-64f0a1");
  });

  it("drops characters a CSS name can't hold", () => {
    expect(projectTransitionName("a b/c.d")).toBe("project-abcd");
  });
});
