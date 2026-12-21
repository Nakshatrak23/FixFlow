
import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app";

describe("FixFlow API Tests", () => {
  it("should return 200 when the health API is running", async () => {
    const response = await request(app).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(
      "FixFlow API is running!"
    );
  });

  it("should reject unauthenticated access to the current user route", async () => {
    const response = await request(app).get("/api/auth/me");

    expect(response.status).toBe(401);
  });
});
