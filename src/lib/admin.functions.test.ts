import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ rpc: vi.fn(), upsert: vi.fn(), from: vi.fn(), header: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => ({
    middleware() { return this; },
    inputValidator() { return this; },
    handler(fn: unknown) { return fn; },
  }),
}));
vi.mock("@tanstack/react-start/server", () => ({ setResponseHeader: mocks.header }));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));

import { listActivityLog, setUserActivityAccess } from "./admin.functions";

type TestHandler = (input: { data?: unknown; context: { supabase: unknown; userId: string } }) => Promise<unknown>;
const context = { supabase: { rpc: mocks.rpc, from: mocks.from }, userId: "top-admin-id" };
const grant = setUserActivityAccess as unknown as TestHandler;
const read = listActivityLog as unknown as TestHandler;

beforeEach(() => {
  vi.clearAllMocks();
  mocks.from.mockReturnValue({ upsert: mocks.upsert });
  mocks.upsert.mockResolvedValue({ error: null });
});

describe("activity server authorization", () => {
  it("allows only the top admin to delegate log access", async () => {
    mocks.rpc.mockResolvedValue({ data: true, error: null });
    await grant({ context, data: { userId: "reader-id", allowed: true } });
    expect(mocks.rpc).toHaveBeenCalledWith("is_top_admin", { _user_id: "top-admin-id" });
    expect(mocks.upsert).toHaveBeenCalledWith(
      { user_id: "reader-id", role: "activity_viewer" },
      { onConflict: "user_id,role", ignoreDuplicates: true },
    );
  });

  it("rejects delegation by another administrator before any write", async () => {
    mocks.rpc.mockResolvedValue({ data: false, error: null });
    await expect(grant({ context, data: { userId: "reader-id", allowed: true } })).rejects.toThrow("Top admin access required.");
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("rejects unapproved readers before querying history", async () => {
    mocks.rpc.mockResolvedValue({ data: false, error: null });
    await expect(read({ context })).rejects.toThrow("Activity log access required.");
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("fails closed when access verification fails", async () => {
    mocks.rpc.mockResolvedValue({ data: true, error: { message: "Unavailable" } });
    await expect(read({ context })).rejects.toThrow("Could not verify activity log access.");
    expect(mocks.from).not.toHaveBeenCalled();
  });
});