import express from "express";
import cors from "cors";
import request from "supertest";
import { parseCorsOrigins } from "../src/utils/corsOrigins.js";

describe("parseCorsOrigins", () => {
  test("falls back to the local Vite dev server", () => {
    expect(parseCorsOrigins(undefined)).toBe("http://localhost:5173");
    expect(parseCorsOrigins("")).toBe("http://localhost:5173");
  });

  test("returns a single origin as a string", () => {
    expect(parseCorsOrigins("https://app.example.com")).toBe(
      "https://app.example.com",
    );
  });

  test("splits a comma-separated list and trims spaces and trailing slashes", () => {
    expect(
      parseCorsOrigins("https://a.example.com/, https://b.example.com ,"),
    ).toEqual(["https://a.example.com", "https://b.example.com"]);
  });

  describe("with several origins", () => {
    const app = express();
    app.use(
      cors({
        origin: parseCorsOrigins("https://a.example.com,https://b.example.com"),
      }),
    );
    app.get("/", (req, res) => res.send("ok"));
    const api = request(app);

    test.each(["https://a.example.com", "https://b.example.com"])(
      "allows %s",
      async (origin) => {
        const response = await api.get("/").set("Origin", origin);
        expect(response.headers["access-control-allow-origin"]).toBe(origin);
      },
    );

    test("does not allow an unlisted origin", async () => {
      const response = await api.get("/").set("Origin", "https://evil.example.com");
      expect(response.headers["access-control-allow-origin"]).toBeUndefined();
    });
  });
});
