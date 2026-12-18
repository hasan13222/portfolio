import { API_BASE, getData } from "@/lib/api";

const BASE = "https://api.test/api";

const response = ({ ok = true, status = 200, json = async () => ({}) } = {}) => ({ ok, status, json });

beforeEach(() => {
  global.fetch = jest.fn();
  jest.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
  delete global.fetch;
});

describe("API_BASE", () => {
  it("comes from NEXT_PUBLIC_API_URL", () => {
    expect(API_BASE).toBe(BASE);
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
