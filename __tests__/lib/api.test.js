import { API_BASE, LIVE_API, LOCAL_API, getData, resolveApiBase } from "@/lib/api";

const BASE = "https://portfolio-project-server.vercel.app/api";

const response = ({ ok = true, status = 200, json = async () => ({}) } = {}) => ({ ok, status, json });

beforeEach(() => {
  global.fetch = jest.fn();
  jest.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
  delete global.fetch;
});

describe("resolveApiBase", () => {
  it("uses the live backend by default", () => {
    expect(resolveApiBase()).toBe(LIVE_API);
    expect(resolveApiBase({ url: "", target: "" })).toBe(LIVE_API);
    expect(resolveApiBase({ target: "live" })).toBe(LIVE_API);
    expect(resolveApiBase({ target: "something-else" })).toBe(LIVE_API);
  });

  it("uses the local backend when the target is local", () => {
    expect(LOCAL_API).toBe("http://localhost:5000/api");
    expect(resolveApiBase({ target: "local" })).toBe(LOCAL_API);
    expect(resolveApiBase({ target: " LOCAL " })).toBe(LOCAL_API);
  });

  it("prefers a full URL over the target and drops trailing slashes", () => {
    expect(resolveApiBase({ url: " https://preview.example/api/ ", target: "local" })).toBe("https://preview.example/api");
  });

  it("is the live backend in tests, where no variable is set", () => {
    expect(API_BASE).toBe(LIVE_API);
    expect(BASE).toBe(LIVE_API);
  });
});

describe("getData", () => {
  it("requests the API path with a 600 second revalidate by default", async () => {
    fetch.mockResolvedValue(response({ json: async () => ({ data: [] }) }));
    await getData("skills");
    expect(fetch).toHaveBeenCalledWith(`${BASE}/skills`, { next: { revalidate: 600 } });
  });

  it("passes a custom revalidate value", async () => {
    fetch.mockResolvedValue(response({ json: async () => ({ data: [] }) }));
    await getData("projects", 60);
    expect(fetch).toHaveBeenCalledWith(`${BASE}/projects`, { next: { revalidate: 60 } });
  });

  it("returns the response's data field", async () => {
    const data = [{ _id: "1" }];
    fetch.mockResolvedValue(response({ json: async () => ({ data }) }));
    await expect(getData("skills")).resolves.toEqual(data);
  });

  it("returns null when the body has no data field", async () => {
    fetch.mockResolvedValue(response({ json: async () => ({ message: "ok" }) }));
    await expect(getData("skills")).resolves.toBeNull();
  });

  it("returns null and logs for a non-OK response", async () => {
    fetch.mockResolvedValue(response({ ok: false, status: 500 }));
    await expect(getData("skills")).resolves.toBeNull();
    expect(console.error).toHaveBeenCalledWith("[api] skills failed:", "HTTP 500");
  });

  it("returns null when fetch rejects", async () => {
    fetch.mockRejectedValue(new Error("network down"));
    await expect(getData("skills")).resolves.toBeNull();
  });

  it("returns null when the body is not JSON", async () => {
    fetch.mockResolvedValue(
      response({
        json: async () => {
          throw new SyntaxError("Unexpected token");
        },
      })
    );
    await expect(getData("skills")).resolves.toBeNull();
  });
});
