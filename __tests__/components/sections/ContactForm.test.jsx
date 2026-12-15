import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ContactForm, { validate } from "@/components/sections/ContactForm";

const SEND_EMAIL_URL = "https://portfolio-project-server.vercel.app/api/contact";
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
  it("POSTs the name, email, message and empty honeypot as JSON to the portfolio server's contact endpoint", async () => {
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
    expect(JSON.parse(options.body)).toEqual({ name: "Ada", email: "ada@example.com", message: "Hello there", website: "" });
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
    // It stays pressed in while the request runs.
    expect(button).toHaveClass("disabled:shadow-pressed-accent");

    await act(async () => resolve(jsonResponse({ success: false })));
    expect(screen.getByRole("button", { name: "Send message" })).toBeEnabled();
  });

  it("replaces the form with a confirmation on success, and can start a fresh message", async () => {
    fetch.mockResolvedValue(jsonResponse({ success: true }));
    const user = userEvent.setup();
    render(<ContactForm />);

    await fillForm(user);
    await submit(user);

    expect(await screen.findByText(/Thanks! Your message was sent/)).toHaveFocus();
    expect(screen.queryByLabelText("Name")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Send another message" }));
    expect(screen.getByLabelText("Name")).toHaveValue("");
    expect(screen.getByLabelText("Email")).toHaveValue("");
    expect(screen.getByLabelText("Message")).toHaveValue("");
  });

  it("says all fields are required", () => {
    render(<ContactForm />);
    expect(screen.getByText("All fields are required.")).toBeInTheDocument();
    for (const label of ["Name", "Email", "Message"]) expect(screen.getByLabelText(label)).toBeRequired();
  });

  it("shows an inline error under each empty field, focuses the first and sends nothing", async () => {
    const user = userEvent.setup();
    render(<ContactForm />);

    await submit(user);

    expect(fetch).not.toHaveBeenCalled();
    const name = screen.getByLabelText("Name");
    expect(name).toHaveFocus();
    expect(name).toHaveAttribute("aria-invalid", "true");
    expect(name).toHaveAccessibleDescription("Please enter your name.");
    expect(screen.getByLabelText("Email")).toHaveAccessibleDescription(/Please enter your email address/);
    expect(screen.getByLabelText("Message")).toHaveAccessibleDescription("Please write a short message.");
  });

  it("clears an error once the field is fixed and the form is resubmitted", async () => {
    fetch.mockResolvedValue(jsonResponse({ success: false }));
    const user = userEvent.setup();
    render(<ContactForm />);

    await submit(user);
    await fillForm(user);
    await submit(user);

    expect(screen.getByLabelText("Name")).not.toHaveAttribute("aria-invalid");
    expect(screen.queryByText("Please enter your name.")).not.toBeInTheDocument();
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("shows an error and keeps the input when the server reports failure", async () => {
    fetch.mockResolvedValue(jsonResponse({ success: false }));
    const user = userEvent.setup();
    render(<ContactForm />);

    await fillForm(user);
    await submit(user);

    expect(await screen.findByText(ERROR)).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent(ERROR);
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

  it("hides the honeypot field from visitors, keyboards and screen readers", () => {
    const { container } = render(<ContactForm />);
    const honeypot = container.querySelector('input[name="website"]');
    expect(honeypot).toHaveAttribute("tabindex", "-1");
    expect(honeypot).toHaveAttribute("autocomplete", "off");
    expect(honeypot).not.toBeRequired();
    expect(honeypot.closest('[aria-hidden="true"]')).toHaveClass("absolute", "-left-[9999px]");
    expect(screen.queryByRole("textbox", { name: "Website" })).not.toBeInTheDocument();
  });

  it("sends whatever a bot typed into the honeypot, so the server can drop it", async () => {
    fetch.mockResolvedValue(jsonResponse({ success: true }));
    const user = userEvent.setup();
    const { container } = render(<ContactForm />);

    await fillForm(user);
    container.querySelector('input[name="website"]').value = "https://spam.example";
    await submit(user);

    expect(JSON.parse(fetch.mock.calls[0][1].body).website).toBe("https://spam.example");
  });

  it("shows an error when the server rate-limits the visitor", async () => {
    fetch.mockResolvedValue(jsonResponse({ success: false, message: "Too many messages. Please try again later." }));
    const user = userEvent.setup();
    render(<ContactForm />);

    await fillForm(user);
    await submit(user);

    expect(await screen.findByText(ERROR)).toBeInTheDocument();
  });

  it("shows a placeholder in the name field", () => {
    render(<ContactForm />);
    expect(screen.getByLabelText("Name")).toHaveAttribute("placeholder", "Your full name");
  });

  it("prompts for what to write in the message", () => {
    render(<ContactForm />);
    expect(screen.getByLabelText("Message")).toHaveAttribute("placeholder", expect.stringMatching(/What are you building/));
  });
});

describe("validate", () => {
  it("accepts a complete message", () => {
    expect(validate({ name: "Ada", email: "ada@example.com", message: "Hi" })).toEqual({});
  });

  it("flags blank fields, treating whitespace as blank", () => {
    expect(Object.keys(validate({ name: " ", email: "", message: undefined }))).toEqual(["name", "email", "message"]);
  });

  it.each(["ada", "ada@", "ada@example", "a da@example.com"])("rejects the email %p", (email) => {
    expect(validate({ name: "Ada", email, message: "Hi" }).email).toMatch(/looks incomplete/);
  });

  it("clears a field's error as soon as it is fixed, before resubmitting", async () => {
    const user = userEvent.setup();
    render(<ContactForm />);
    await submit(user);
    expect(screen.getByText("Please enter your name.")).toBeInTheDocument();

    await user.type(screen.getByLabelText("Name"), "A");
    expect(screen.queryByText("Please enter your name.")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Name")).not.toHaveAttribute("aria-invalid");
    // Fields that are still empty keep their errors.
    expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("flags a malformed email when the visitor leaves the field", async () => {
    const user = userEvent.setup();
    render(<ContactForm />);
    await user.type(screen.getByLabelText("Email"), "bad@x");
    expect(screen.getByLabelText("Email")).not.toHaveAttribute("aria-invalid");
    await user.tab();
    expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");

    await user.clear(screen.getByLabelText("Email"));
    await user.type(screen.getByLabelText("Email"), "bad@example.com");
    expect(screen.getByLabelText("Email")).not.toHaveAttribute("aria-invalid");
  });

  it("doesn't flag an empty field just because the visitor tabbed past it", async () => {
    const user = userEvent.setup();
    render(<ContactForm />);
    await user.click(screen.getByLabelText("Name"));
    await user.tab();
    expect(screen.getByLabelText("Name")).not.toHaveAttribute("aria-invalid");
  });
});
