"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const vitest_1 = require("vitest");
const app_1 = require("../../src/app");
(0, vitest_1.describe)("GET /api/health", () => {
    (0, vitest_1.it)("returns the API health status", async () => {
        const response = await (0, supertest_1.default)(app_1.app).get("/api/health");
        (0, vitest_1.expect)(response.status).toBe(200);
        (0, vitest_1.expect)(response.body).toEqual({
            status: "ok",
            service: "event-ticket-booking-api",
        });
    });
});
//# sourceMappingURL=health.test.js.map