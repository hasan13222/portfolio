import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ContactForm from "@/components/sections/ContactForm";

const SEND_EMAIL_URL = "https://portfolio-server-indol-omega.vercel.app/send-email";
const ERROR = /Couldn.t send your message/;

const jsonResponse = (body) => ({ json: async () => body });

const fillForm = async (user) => {
  await user.type(screen.getByLabelText("Name"), "Ada");
  await user.type(screen.getByLabelText("Email"), "ada@example.com");
  await user.type(screen.getByLabelText("Message"), "Hello there");
};

const submit = (user) => user.click(screen.getByRole("button", { name: "Send message" }));

beforeEach(() => {
  global.fetch = jest.fn();
});

afterEach(() => {
  delete global.fetch;
  jest.useRealTimers();
});

describe("ContactForm", () => {
  it("POSTs the name, email and message as JSON to the send-email endpoint", async () => {
    fetch.mockResolvedValue(jsonResponse({ success: true }));
    const user = userEvent.setup();
    render(<ContactForm />);

    await fillForm(user);
    await submit(user);

    expect(fetch).toHaveBeenCalledTimes(1);
    const [url, options] = fetch.mock.calls[0];
    expect(url).toBe(SEND_EMAIL_URL);
    expect(options.method).toBe("POST");
    expect(options.headers).toEqual({ "Content-Type": "application/json" });
    expect(JSON.parse(options.body)).toEqual({ name: "Ada", email: "ada@example.com", message: "Hello there" });
    expect(options.signal).toBeInstanceOf(AbortSignal);
  });

  it("disables the button and shows 'Sending…' while the request is in flight", async () => {
    let resolve;
    fetch.mockReturnValue(new Promise((r) => (resolve = r)));
    const user = userEvent.setup();
    render(<ContactForm />);

    await fillForm(user);
    await submit(user);

    const button = screen.getByRole("button", { name: "Sending…" });
    expect(button).toBeDisabled();

    await act(async () => resolve(jsonResponse({ success: true })));
    expect(screen.getByRole("button", { name: "Send message" })).toBeEnabled();
  });

  it("thanks the user and clears the form on success", async () => {
    fetch.mockResolvedValue(jsonResponse({ success: true }));
    const user = userEvent.setup();
    render(<ContactForm />);

    await fillForm(user);
    await submit(user);

    expect(await screen.findByText(/Thanks! Your message was sent/)).toBeInTheDocument();
    expect(screen.getByLabelText("Name")).toHaveValue("");
    expect(screen.getByLabelText("Email")).toHaveValue("");
    expect(screen.getByLabelText("Message")).toHaveValue("");
  });

  it("shows an error and keeps the input when the server reports failure", async () => {
    fetch.mockResolvedValue(jsonResponse({ success: false }));
    const user = userEvent.setup();
    render(<ContactForm />);

    await fillForm(user);
    await submit(user);

    expect(await screen.findByText(ERROR)).toBeInTheDocument();
    expect(screen.getByLabelText("Name")).toHaveValue("Ada");
  });

  it("shows an error without a mailto link when the request fails and no email is known", async () => {
    fetch.mockRejectedValue(new TypeError("Failed to fetch"));
    const user = userEvent.setup();
    render(<ContactForm />);

    await fillForm(user);
    await submit(user);

    expect(await screen.findByText(ERROR)).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("aborts the request and shows an error after 15 seconds", async () => {
    jest.useFakeTimers();
    // Settle only when the component aborts, as a real fetch does.
    fetch.mockImplementation(
      (_url, { signal }) =>
        new Promise((_resolve, reject) => {
          signal.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")));
        })
    );
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(<ContactForm />);

    await fillForm(user);
    await submit(user);
    expect(screen.getByRole("button", { name: "Sending…" })).toBeDisabled();

    await act(async () => {
      jest.advanceTimersByTime(14_999);
    });
    expect(screen.queryByText(ERROR)).not.toBeInTheDocument();

    await act(async () => {
      jest.advanceTimersByTime(1);
    });
    expect(await screen.findByText(ERROR)).toBeInTheDocument();
    expect(fetch.mock.calls[0][1].signal.aborted).toBe(true);
  });

  it("offers an email fallback when sending fails and an email is known", async () => {
    fetch.mockResolvedValue(jsonResponse({ success: false }));
    const user = userEvent.setup();
    render(<ContactForm email="hello@example.com" />);

    await fillForm(user);
    await submit(user);

    expect(await screen.findByText(ERROR)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "hello@example.com" })).toHaveAttribute("href", "mailto:hello@example.com");
  });

  it("prompts for what to write in the message", () => {
    render(<ContactForm />);
    expect(screen.getByLabelText("Message")).toHaveAttribute("placeholder", expect.stringMatching(/What are you building/));
  });
});

