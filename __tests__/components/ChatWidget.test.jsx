import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ChatWidget, { CHAT_URL, Linkified, MAX_CHARS, STARTERS, THINKING_STEPS, TypingIndicator } from "@/components/ChatWidget";

const reply = (text, status = 200) => ({ ok: status < 400, status, json: async () => ({ success: true, data: { reply: text } }) });
const failure = (status) => ({ ok: false, status, json: async () => ({ success: false, message: "nope" }) });

const openChat = (user) => user.click(screen.getByRole("button", { name: "Ask about Jamil" }));
const ask = async (user, text) => {
  await user.type(screen.getByLabelText("Your question"), text);
  await user.click(screen.getByRole("button", { name: "Send question" }));
};

beforeEach(() => {
  global.fetch = jest.fn();
});

afterEach(() => {
  delete global.fetch;
  jest.useRealTimers();
});

describe("ChatWidget", () => {
  it("starts closed and opens a panel with a greeting, starters and focus on the input", async () => {
    const user = userEvent.setup();
    render(<ChatWidget />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await openChat(user);
    const dialog = screen.getByRole("dialog", { name: "Ask about Jamil" });
    expect(within(dialog).getByText(/Ask me anything about Jamil/)).toBeInTheDocument();
    for (const starter of STARTERS) expect(within(dialog).getByRole("button", { name: starter })).toBeInTheDocument();
    expect(screen.getByLabelText("Your question")).toHaveFocus();
    expect(screen.getByLabelText("Your question")).toHaveAttribute("maxLength", String(MAX_CHARS));
  });

  it("closes with the close button, the bubble or Escape, and returns focus to the bubble", async () => {
    const user = userEvent.setup();
    render(<ChatWidget />);

    await openChat(user);
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Close chat" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    const bubble = screen.getByRole("button", { name: "Ask about Jamil" });
    expect(bubble).toHaveFocus();
    expect(bubble).toHaveAttribute("aria-expanded", "false");

    await openChat(user);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    // Escape works even when focus has left the panel.
    await openChat(user);
    act(() => document.activeElement.blur());
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await openChat(user);
    const toggle = screen.getAllByRole("button", { name: "Close chat" }).find((b) => b.hasAttribute("aria-expanded"));
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    await user.click(toggle);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("names the orb in a tooltip beside it, only while the panel is closed", async () => {
    const user = userEvent.setup();
    render(<ChatWidget />);
    const orb = screen.getByRole("button", { name: "Ask about Jamil" });
    const tip = screen.getByText("Ask about Jamil");
    expect(tip).toHaveAttribute("aria-hidden", "true");
    expect(orb.parentElement).toContainElement(tip);
    expect(orb.parentElement).toHaveClass("group");

    await user.click(orb);
    expect(orb.parentElement).not.toHaveTextContent("Ask about Jamil");
    await user.click(orb);
    expect(orb.parentElement).toHaveTextContent("Ask about Jamil");
  });

  it("launches from the orb, which swirls busy while a reply is on its way", async () => {
    let answer;
    fetch.mockReturnValueOnce(new Promise((resolve) => (answer = resolve)));
    const user = userEvent.setup();
    render(<ChatWidget />);
    const orb = screen.getByRole("button", { name: "Ask about Jamil" });
    expect(orb).toHaveClass("chat-orb");
    expect(orb).toHaveAttribute("data-state", "idle");

    await openChat(user);
    expect(orb).toHaveAttribute("data-state", "open");
    await ask(user, "Hi");
    expect(orb).toHaveAttribute("data-state", "busy");

    await act(async () => answer(reply("Hello!")));
    expect(await screen.findByText("Hello!")).toBeInTheDocument();
    expect(orb).toHaveAttribute("data-state", "open");
  });

  it("POSTs the conversation to the chat endpoint and shows the reply", async () => {
    fetch.mockResolvedValueOnce(reply("Jamil built Shop."));
    const user = userEvent.setup();
    render(<ChatWidget />);
    await openChat(user);

    await ask(user, "  What has he built?  ");

    expect(await screen.findByText("Jamil built Shop.")).toBeInTheDocument();
    expect(screen.getByText("What has he built?")).toBeInTheDocument();
    const [url, options] = fetch.mock.calls[0];
    expect(url).toBe(CHAT_URL);
    expect(options.method).toBe("POST");
    expect(options.headers).toEqual({ "Content-Type": "application/json" });
    expect(JSON.parse(options.body)).toEqual({ messages: [{ role: "user", content: "What has he built?" }] });
    expect(screen.getByLabelText("Your question")).toHaveValue("");
    expect(screen.getByLabelText("Your question")).toHaveFocus();
    // Starters are only offered before the first question.
    expect(screen.queryByRole("button", { name: STARTERS[0] })).not.toBeInTheDocument();
  });

  it("sends the earlier turns with a follow-up question", async () => {
    fetch.mockResolvedValueOnce(reply("First answer")).mockResolvedValueOnce(reply("Second answer"));
    const user = userEvent.setup();
    render(<ChatWidget />);
    await openChat(user);

    await ask(user, "one");
    await screen.findByText("First answer");
    await ask(user, "two");
    await screen.findByText("Second answer");

    expect(JSON.parse(fetch.mock.calls[1][1].body).messages).toEqual([
      { role: "user", content: "one" },
      { role: "assistant", content: "First answer" },
      { role: "user", content: "two" },
    ]);
  });

  it("a starter chip asks its question", async () => {
    fetch.mockResolvedValueOnce(reply("Lots of things."));
    const user = userEvent.setup();
    render(<ChatWidget />);
    await openChat(user);

    await user.click(screen.getByRole("button", { name: STARTERS[1] }));
    expect(await screen.findByText("Lots of things.")).toBeInTheDocument();
    expect(JSON.parse(fetch.mock.calls[0][1].body).messages).toEqual([{ role: "user", content: STARTERS[1] }]);
  });

  it("shows a thinking status while waiting and disables Send", async () => {
    let resolve;
    fetch.mockReturnValueOnce(new Promise((r) => (resolve = r)));
    const user = userEvent.setup();
    render(<ChatWidget />);
    await openChat(user);

    await ask(user, "Hi");
    expect(screen.getByRole("status")).toHaveTextContent("Thinking…");
    await user.type(screen.getByLabelText("Your question"), "again");
    expect(screen.getByRole("button", { name: "Send question" })).toBeDisabled();

    await act(async () => resolve(reply("Hello")));
    expect(await screen.findByText("Hello")).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("doesn't send an empty question", async () => {
    const user = userEvent.setup();
    render(<ChatWidget />);
    await openChat(user);
    expect(screen.getByRole("button", { name: "Send question" })).toBeDisabled();
    await user.type(screen.getByLabelText("Your question"), "   {Enter}");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("shows a 'too many questions' message on 429", async () => {
    fetch.mockResolvedValueOnce(failure(429));
    const user = userEvent.setup();
    render(<ChatWidget />);
    await openChat(user);
    await ask(user, "Hi");
    expect(await screen.findByRole("alert")).toHaveTextContent(/Too many questions/);
  });

  it.each([
    ["a server error", () => fetch.mockResolvedValueOnce(failure(503))],
    ["a network failure", () => fetch.mockRejectedValueOnce(new Error("offline"))],
    ["a reply without text", () => fetch.mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ data: {} }) })],
  ])("shows a friendly error on %s and keeps the question", async (_label, arrange) => {
    arrange();
    const user = userEvent.setup();
    render(<ChatWidget />);
    await openChat(user);
    await ask(user, "Hi there");
    expect(await screen.findByRole("alert")).toHaveTextContent(/couldn.t answer just now/);
    expect(screen.getByText("Hi there")).toBeInTheDocument();
  });

  it("has no clear button before the first question", async () => {
    const user = userEvent.setup();
    render(<ChatWidget />);
    await openChat(user);
    expect(screen.queryByRole("button", { name: "Clear chat" })).not.toBeInTheDocument();
  });

  it("clear starts a new session: messages, starters and history reset", async () => {
    fetch.mockResolvedValueOnce(reply("First answer")).mockResolvedValueOnce(reply("Fresh answer"));
    const user = userEvent.setup();
    render(<ChatWidget />);
    await openChat(user);
    await ask(user, "one");
    await screen.findByText("First answer");

    await user.click(screen.getByRole("button", { name: "Clear chat" }));
    expect(screen.queryByText("one")).not.toBeInTheDocument();
    expect(screen.queryByText("First answer")).not.toBeInTheDocument();
    expect(screen.getByText(/Ask me anything about Jamil/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: STARTERS[0] })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Clear chat" })).not.toBeInTheDocument();
    expect(screen.getByLabelText("Your question")).toHaveFocus();

    // The next question goes out without the old turns.
    await ask(user, "two");
    await screen.findByText("Fresh answer");
    expect(JSON.parse(fetch.mock.calls[1][1].body).messages).toEqual([{ role: "user", content: "two" }]);
  });

  it("clear removes an error", async () => {
    fetch.mockResolvedValueOnce(failure(503));
    const user = userEvent.setup();
    render(<ChatWidget />);
    await openChat(user);
    await ask(user, "Hi");
    await screen.findByRole("alert");

    await user.click(screen.getByRole("button", { name: "Clear chat" }));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("clear while waiting cancels the request and drops its late reply", async () => {
    let resolve;
    let signal;
    fetch.mockImplementationOnce((_url, options) => {
      signal = options.signal;
      return new Promise((r) => (resolve = r));
    });
    const user = userEvent.setup();
    render(<ChatWidget />);
    await openChat(user);
    await ask(user, "Hi");
    expect(screen.getByRole("status")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Clear chat" }));
    expect(signal.aborted).toBe(true);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();

    await act(async () => resolve(reply("Too late")));
    expect(screen.queryByText("Too late")).not.toBeInTheDocument();
    expect(screen.queryByText("Hi")).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("gives up after 30 seconds", async () => {
    jest.useFakeTimers();
    fetch.mockImplementationOnce(
      (_url, { signal }) => new Promise((_resolve, reject) => signal.addEventListener("abort", () => reject(new Error("aborted")))),
    );
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(<ChatWidget />);
    await openChat(user);
    await ask(user, "Hi");

    await act(async () => {
      jest.advanceTimersByTime(30000);
    });
    expect(await screen.findByRole("alert")).toHaveTextContent(/couldn.t answer just now/);
  });
});

describe("Linkified", () => {
  it("turns URLs into safe external links and leaves the rest as text", () => {
    render(
      <p data-testid="out">
        <Linkified text="See https://shop.example/app. Or <b>this</b>." />
      </p>,
    );
    const link = screen.getByRole("link", { name: "https://shop.example/app" });
    expect(link).toHaveAttribute("href", "https://shop.example/app");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(screen.getByTestId("out")).toHaveTextContent("See https://shop.example/app. Or <b>this</b>.");
    expect(screen.getByTestId("out").querySelector("b")).toBeNull();
  });
});

describe("TypingIndicator", () => {
  it("moves the thinking line on while a slow reply is on its way", () => {
    jest.useFakeTimers();
    try {
      render(<TypingIndicator />);
      const status = screen.getByRole("status");
      expect(status).toHaveTextContent(`${THINKING_STEPS[0].text}…`);
      act(() => jest.advanceTimersByTime(THINKING_STEPS[1].after));
      expect(status).toHaveTextContent(`${THINKING_STEPS[1].text}…`);
      act(() => jest.advanceTimersByTime(THINKING_STEPS[2].after - THINKING_STEPS[1].after));
      expect(status).toHaveTextContent(`${THINKING_STEPS[2].text}…`);
    } finally {
      jest.useRealTimers();
    }
  });
});
