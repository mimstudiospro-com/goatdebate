import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mockResetPasswordForEmail = vi.hoisted(() => vi.fn());
const mockUpdateUser = vi.hoisted(() => vi.fn());

vi.mock("../lib/supabase", () => ({
  supabase: {
    auth: {
      resetPasswordForEmail: mockResetPasswordForEmail,
      updateUser: mockUpdateUser,
    },
  },
  supabaseConfigured: true,
}));

import {
  parseAuthRedirectError,
  requestPasswordReset,
  updatePassword,
} from "../lib/auth";
import { sharedAuthStorage } from "../lib/sharedCookieStorage";

const ORIGIN = "https://goatdebate.mimstudiospro.com";
const KEY = "sb-freqksgnswajwhfbubec-auth-token";

/**
 * A cookie jar that, like a browser, treats a Domain-scoped cookie
 * and a host-only cookie of the same name as distinct cookies —
 * the adapter relies on that when it deletes host-only twins.
 */
function stubBrowser(hostname: string) {
  const jar = new Map<string, { name: string; value: string; attrs: string }>();
  const local = new Map<string, string>();
  const documentStub: Record<string, unknown> = {};
  Object.defineProperty(documentStub, "cookie", {
    get: () =>
      [...jar.values()].map((c) => `${c.name}=${c.value}`).join("; "),
    set: (raw: string) => {
      const [pair, ...attrParts] = raw.split(";").map((s) => s.trim());
      const eq = pair.indexOf("=");
      const name = pair.slice(0, eq);
      const value = pair.slice(eq + 1);
      const attrs = attrParts.join("; ");
      const domain = /Domain=([^;]+)/.exec(attrs)?.[1] ?? hostname;
      const jarKey = `${name}|${domain}`;
      if (/Max-Age=0\b/.test(attrs)) jar.delete(jarKey);
      else jar.set(jarKey, { name, value, attrs });
    },
  });
  Object.defineProperty(globalThis, "window", {
    value: { location: { hostname, origin: ORIGIN, hash: "" } },
    configurable: true,
  });
  Object.defineProperty(globalThis, "document", {
    value: documentStub,
    configurable: true,
  });
  Object.defineProperty(globalThis, "localStorage", {
    value: {
      getItem: (key: string) => local.get(key) ?? null,
      setItem: (key: string, value: string) => {
        local.set(key, value);
      },
      removeItem: (key: string) => {
        local.delete(key);
      },
    },
    configurable: true,
  });
  return { jar, local };
}

afterEach(() => {
  Reflect.deleteProperty(globalThis, "window");
  Reflect.deleteProperty(globalThis, "document");
  Reflect.deleteProperty(globalThis, "localStorage");
});

describe("sharedAuthStorage (SSO cookie)", () => {
  it("stores the session in a Domain=.mimstudiospro.com cookie on production hosts", () => {
    const { jar, local } = stubBrowser("goatdebate.mimstudiospro.com");
    local.set(KEY, "stale-local-copy");
    const storage = sharedAuthStorage();
    expect(storage).toBeDefined();
    storage?.setItem(KEY, '{"access_token":"abc","user":"Hiram — fan"}');
    const cookie = jar.get(`${KEY}|.mimstudiospro.com`);
    expect(cookie?.value.startsWith("base64-")).toBe(true);
    expect(cookie?.attrs).toContain("Path=/");
    expect(cookie?.attrs).toContain("Secure");
    expect(cookie?.attrs).toContain("SameSite=Lax");
    expect(cookie?.attrs).toContain("Max-Age=34560000");
    expect(storage?.getItem(KEY)).toBe('{"access_token":"abc","user":"Hiram — fan"}');
    // The legacy per-origin copy is gone, so it cannot resurrect the
    // session after a sign-out on another subdomain.
    expect(local.has(KEY)).toBe(false);
  });

  it("chunks large sessions and clears stale chunks when the value shrinks or is removed", () => {
    const { jar } = stubBrowser("goatdebate.mimstudiospro.com");
    const storage = sharedAuthStorage();
    const big = "x".repeat(8000);
    storage?.setItem(KEY, big);
    expect(jar.has(`${KEY}.0|.mimstudiospro.com`)).toBe(true);
    expect(jar.has(`${KEY}.1|.mimstudiospro.com`)).toBe(true);
    expect(jar.has(`${KEY}|.mimstudiospro.com`)).toBe(false);
    expect(storage?.getItem(KEY)).toBe(big);

    storage?.setItem(KEY, "small");
    expect(jar.has(`${KEY}|.mimstudiospro.com`)).toBe(true);
    expect(jar.has(`${KEY}.0|.mimstudiospro.com`)).toBe(false);
    expect(storage?.getItem(KEY)).toBe("small");

    storage?.removeItem(KEY);
    expect(storage?.getItem(KEY)).toBeNull();
    expect([...jar.keys()].filter((k) => k.startsWith(KEY))).toEqual([]);
  });

  it("promotes a legacy localStorage session into the shared cookie once", () => {
    const { jar, local } = stubBrowser("goatdebate.mimstudiospro.com");
    local.set(KEY, "legacy-session");
    const storage = sharedAuthStorage();
    expect(storage?.getItem(KEY)).toBe("legacy-session");
    expect(jar.has(`${KEY}|.mimstudiospro.com`)).toBe(true);
    expect(local.has(KEY)).toBe(false);
  });

  it("uses per-origin localStorage off production, including lookalike hosts", () => {
    for (const hostname of [
      "localhost",
      "preview.example.com",
      "evilmimstudiospro.com",
      "mimstudiospro.com.evil.com",
    ]) {
      const { jar, local } = stubBrowser(hostname);
      const storage = sharedAuthStorage();
      storage?.setItem(KEY, "local-only");
      expect(local.get(KEY)).toBe("local-only");
      expect(jar.size).toBe(0);
      expect(storage?.getItem(KEY)).toBe("local-only");
      storage?.removeItem(KEY);
      expect(storage?.getItem(KEY)).toBeNull();
    }
  });

  it("treats the apex domain as production too", () => {
    const { jar } = stubBrowser("mimstudiospro.com");
    sharedAuthStorage()?.setItem(KEY, "apex-session");
    expect(jar.has(`${KEY}|.mimstudiospro.com`)).toBe(true);
  });
});

describe("password reset", () => {
  beforeEach(() => {
    mockResetPasswordForEmail.mockReset();
    mockUpdateUser.mockReset();
    stubBrowser("goatdebate.mimstudiospro.com");
  });

  it("emails a reset link that returns to this site's reset page", async () => {
    mockResetPasswordForEmail.mockResolvedValue({ data: {}, error: null });
    await requestPasswordReset("fan@example.com");
    expect(mockResetPasswordForEmail).toHaveBeenCalledWith("fan@example.com", {
      redirectTo: `${ORIGIN}/#/reset-password`,
    });
  });

  it("throws the Supabase message when the reset email fails", async () => {
    mockResetPasswordForEmail.mockResolvedValue({
      data: null,
      error: { message: "Email rate limit exceeded" },
    });
    await expect(requestPasswordReset("fan@example.com")).rejects.toThrow(
      "Email rate limit exceeded",
    );
  });

  it("updates the password on the recovery session", async () => {
    mockUpdateUser.mockResolvedValue({ data: {}, error: null });
    await updatePassword("new-password-123");
    expect(mockUpdateUser).toHaveBeenCalledWith({ password: "new-password-123" });
  });

  it("throws the Supabase message when updating fails", async () => {
    mockUpdateUser.mockResolvedValue({
      data: {},
      error: { message: "Auth session missing!" },
    });
    await expect(updatePassword("new-password-123")).rejects.toThrow(
      "Auth session missing!",
    );
  });
});

describe("parseAuthRedirectError", () => {
  it("explains an expired link from the hash", () => {
    expect(
      parseAuthRedirectError(
        "#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired",
        "",
      ),
    ).toBe("That link has expired or was already used. Request a new one below.");
  });

  it("surfaces other error descriptions from the query", () => {
    expect(
      parseAuthRedirectError("", "?error=access_denied&error_description=User+denied+access"),
    ).toBe("User denied access");
  });

  it("returns null for normal routes and PKCE callbacks", () => {
    expect(parseAuthRedirectError("#/reset-password", "?code=abc123")).toBeNull();
    expect(parseAuthRedirectError("#/debate/jordan-vs-lebron", "")).toBeNull();
    expect(parseAuthRedirectError("", "")).toBeNull();
  });
});
