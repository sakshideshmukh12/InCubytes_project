import axios, { AxiosError, AxiosHeaders } from "axios";
import { beforeEach, describe, expect, it } from "vitest";

import { api, getApiErrorMessage } from "./api";

describe("api client", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("adds the stored bearer token to requests", async () => {
    window.localStorage.setItem("event-ticket-token", "access-token");
    let authorization: unknown;

    await api.get("/probe", {
      adapter: async (config) => {
        authorization = config.headers.get("Authorization");
        return {
          data: {},
          status: 200,
          statusText: "OK",
          headers: new AxiosHeaders(),
          config,
        };
      },
    });

    expect(authorization).toBe("Bearer access-token");
  });

  it("does not add authorization when no token is stored", async () => {
    let authorization: unknown;

    await api.get("/probe", {
      adapter: async (config) => {
        authorization = config.headers.get("Authorization");
        return {
          data: {},
          status: 200,
          statusText: "OK",
          headers: new AxiosHeaders(),
          config,
        };
      },
    });

    expect(authorization).toBeUndefined();
  });

  it("returns server errors and falls back for other failures", () => {
    const axiosError = new AxiosError("Request failed");
    axiosError.response = {
      data: { error: "No seats available" },
      status: 409,
      statusText: "Conflict",
      headers: new AxiosHeaders(),
      config: { headers: new AxiosHeaders() },
    };

    expect(getApiErrorMessage(axiosError)).toBe("No seats available");
    expect(getApiErrorMessage(new Error("network"))).toBe(
      "The request could not be completed",
    );
    expect(getApiErrorMessage(axios.create())).toBe(
      "The request could not be completed",
    );
  });
});
