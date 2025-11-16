import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import app from "../src/app.js";
import { User } from "../src/models/User.js";
import { Sweet } from "../src/models/Sweet.js";

let mongoServer;
let adminToken;
let userToken;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  await User.deleteMany({});
  await Sweet.deleteMany({});

  // create admin
  const adminRes = await request(app).post("/api/auth/register").send({
    name: "Admin",
    email: "admin@example.com",
    password: "password123",
    role: "admin"
  });
  adminToken = adminRes.body.token;

  // create normal user
  const userRes = await request(app).post("/api/auth/register").send({
    name: "User",
    email: "user@example.com",
    password: "password123"
  });
  userToken = userRes.body.token;
});

describe("Sweets API", () => {
  it("admin can create a sweet", async () => {
    const res = await request(app)
      .post("/api/sweets")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        name: "Gulab Jamun",
        category: "Indian",
        price: 20,
        quantity: 100
      });
    expect(res.statusCode).toBe(201);
    expect(res.body.name).toBe("Gulab Jamun");
  });

  it("normal user cannot create a sweet", async () => {
    const res = await request(app)
      .post("/api/sweets")
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        name: "Rasgulla",
        category: "Indian",
        price: 25,
        quantity: 50
      });
    expect(res.statusCode).toBe(403);
  });

  it("user can view sweets list and purchase", async () => {
    const create = await request(app)
      .post("/api/sweets")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        name: "Ladoo",
        category: "Indian",
        price: 10,
        quantity: 5
      });

    const id = create.body._id;

    const listRes = await request(app)
      .get("/api/sweets")
      .set("Authorization", `Bearer ${userToken}`);

    expect(listRes.statusCode).toBe(200);
    expect(listRes.body.length).toBe(1);

    const purchaseRes = await request(app)
      .post(`/api/sweets/${id}/purchase`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ quantity: 2 });

    expect(purchaseRes.statusCode).toBe(200);
    expect(purchaseRes.body.quantity).toBe(3);
  });

  it("search sweets by name", async () => {
    await request(app)
      .post("/api/sweets")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        name: "Kaju Katli",
        category: "Indian",
        price: 50,
        quantity: 20
      });

    const res = await request(app)
      .get("/api/sweets/search?name=kaju")
      .set("Authorization", `Bearer ${userToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBe(1);
  });
});
