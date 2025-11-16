import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import app from "../src/app.js";
import { User } from "../src/models/User.js";

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  await User.deleteMany({});
});

describe("Auth API", () => {
  it("should register a new user", async () => {
    const res = await request(app).post("/api/auth/register").send({
      name: "Test User",
      email: "test@example.com",
      password: "password123"
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe("test@example.com");
  });

  it("should not register user with existing email", async () => {
    await User.create({
      name: "Existing",
      email: "exist@example.com",
      password: "password123"
    });

    const res = await request(app).post("/api/auth/register").send({
      name: "New",
      email: "exist@example.com",
      password: "password123"
    });

    expect(res.statusCode).toBe(409);
  });

  it("should login an existing user", async () => {
    const registerRes = await request(app).post("/api/auth/register").send({
      name: "Login User",
      email: "login@example.com",
      password: "password123"
    });

    const res = await request(app).post("/api/auth/login").send({
      email: "login@example.com",
      password: "password123"
    });

    expect(res.statusCode).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe("login@example.com");
  });
});
