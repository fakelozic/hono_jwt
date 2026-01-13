import { describe, expect, it } from "bun:test";
import { uuidv7 } from "../utils/uuidv7";
import type { UUIDv7 } from "../types/uuidv7";
import { loginReq, logoutReq, signupReq } from "../test/test-helpers";

describe("signup endpoint", () => {
  it("should signup a user", async () => {
    const randomEmail = uuidv7() + "@email.com";
    const randomPassword = uuidv7();

    const req = signupReq(randomEmail, randomPassword);
    const res = await Bun.fetch(req);
    const json = await res.json();
    expect(res.status).toBe(201);
    expect(json).toEqual({
      message: "user register successfully",
      user: { id: expect.any(String), email: randomEmail },
    });
    const cookies = res.headers.get("set-cookie");
    expect(cookies).toMatch(/authToken=/);
  });

  it("should return 409 if email already exist", async () => {
    const randomEmail = uuidv7() + "@email.com";
    const randomPassword = uuidv7();

    const req = signupReq(randomEmail, randomPassword);
    const res = await Bun.fetch(req);
    expect(res.status).toBe(201);

    const req2 = signupReq(randomEmail, randomPassword);
    const res2 = await Bun.fetch(req2);
    const json = await res2.json();
    expect(res2.status).toBe(409);
    expect(json).toEqual({ errors: ["Email already exists"] });
  });

  it("should return error if missing email and password", async () => {
    const req = signupReq("", "");
    const res = await Bun.fetch(req);
    const json = await res.json();
    expect(res.status).toBe(400);
    expect(json).toEqual({
      errors: [
        "Invalid email address",
        "Password must be at least 8 characters long",
      ],
    });
  });
});

describe("login endpoint", () => {
  it("should login a user", async () => {
    const randomEmail = uuidv7() + "@email.com";
    const randomPassword = uuidv7();

    type JsonResponse = {
      message: string;
      user: { id: UUIDv7; email: string };
    };

    const req = signupReq(randomEmail, randomPassword);
    const res = await Bun.fetch(req);
    const json = (await res.json()) as JsonResponse;

    const req2 = loginReq(randomEmail, randomPassword);
    const res2 = await Bun.fetch(req2);
    const json2 = (await res2.json()) as JsonResponse;

    expect(res2.status).toBe(200);
    expect(json.user).toEqual(json2.user);
    const cookies = res2.headers.get("set-cookie");
    expect(cookies).toMatch(/authToken=/);
  });
  it("should return error if missing email and password", async () => {
    const req = loginReq("", "");
    const res = await Bun.fetch(req);
    const json = await res.json();
    expect(res.status).toBe(400);
    expect(json).toEqual({
      errors: [
        "Invalid email address",
        "Password must be at least 8 characters long",
      ],
    });
  });
  it("should return error if wrong email and password", async () => {
    const req = loginReq("wrong@example.com", "wrongPassword");
    const res = await Bun.fetch(req);
    const json = await res.json();
    expect(res.status).toBe(401);
    expect(json).toEqual({
      errors: ["Invalid credentials"],
    });
  });
});

describe("logout endpoint", () => {
  it("should logout a user", async () => {
    const logout = logoutReq();
    const res = await Bun.fetch(logout);
    const json = await res.json();
    expect(res.status).toBe(200);
    expect(json).toEqual({ message: "Logout Successful" });
    const cookies = res.headers.get("set-cookie");
    expect(cookies).toMatch(/authToken=;/)
  });
});
