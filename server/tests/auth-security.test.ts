import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";

const mocks = vi.hoisted(() => ({
  jwtVerify: vi.fn(),
  findById: vi.fn(),
}));

vi.mock("jsonwebtoken", () => ({
  default: {
    verify: mocks.jwtVerify,
  },
}));

vi.mock("../src/models/User.js", () => ({
  default: {
    findById: mocks.findById,
  },
}));

import app from "../src/app";

describe("authentication security", () => {
  beforeEach(() => {
    process.env.ACCESS_TOKEN_SECRET = "test-access-token-secret";
    mocks.jwtVerify.mockReset();
    mocks.findById.mockReset();
  });

  it("rejects inactive users even when their access token is valid", async () => {
    mocks.jwtVerify.mockReturnValue({
      userId: "507f1f77bcf86cd799439011",
      role: "ADMIN",
    });
    mocks.findById.mockReturnValue({
      select: vi.fn().mockResolvedValue({
        role: "REPORTER",
        isActive: false,
      }),
    });

    const response = await request(app)
      .get("/api/auth/me")
      .set("Cookie", "accessToken=valid-token");

    expect(response.status).toBe(401);
  });

  it("uses the current database role instead of the stale JWT role", async () => {
    mocks.jwtVerify.mockReturnValue({
      userId: "507f1f77bcf86cd799439011",
      role: "ADMIN",
    });
    const user = {
      id: "507f1f77bcf86cd799439011",
      name: "Test User",
      email: "test@example.com",
      role: "DEVELOPER",
      isActive: true,
    };
    mocks.findById.mockImplementation(() => ({
      ...user,
      select: vi.fn().mockResolvedValue({
        role: user.role,
        isActive: user.isActive,
      }),
    }));

    const response = await request(app)
      .get("/api/auth/me")
      .set("Cookie", "accessToken=valid-token");

    expect(response.status).toBe(200);
    expect(response.body.data.user.role).toBe("DEVELOPER");
  });

  it("returns no cookie logging when refresh is called without a cookie", async () => {
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});

    const response = await request(app).post("/api/auth/refresh");

    expect(response.status).toBe(401);
    expect(logSpy).not.toHaveBeenCalled();

    logSpy.mockRestore();
  });

  it("rate limits repeated login requests", async () => {
    for (let attempt = 0; attempt < 10; attempt += 1) {
      await request(app).post("/api/auth/login").send({});
    }

    const response = await request(app)
      .post("/api/auth/login")
      .send({});

    expect(response.status).toBe(429);
    expect(response.body.success).toBe(false);
  });
});
