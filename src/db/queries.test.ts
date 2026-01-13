import { describe, expect, it, beforeEach, afterEach } from "bun:test";
import { getUserByEmail, insertUser } from "./queries";
import { uuidv7 } from "../utils/uuidv7";
import { dbConn } from "./db";

const db = dbConn();

describe("insertUser", () => {
  it("should insert a user into the database", async () => {
    const randomEmail = uuidv7() + "@mail.com";
    const password = "password";
    const userId = await insertUser(db, randomEmail, password);
    expect(userId).toBeDefined();
  });

  it("should throw an error if the email is already in the db", async () => {
    const email = "test@mail.com";
    const password = "password";
    try {
      await insertUser(db, email, password);
      await insertUser(db, email, password);
    } catch (error) {
      expect(error).toBeInstanceOf(Error);
      if (error instanceof Error) {
        expect(error.message).toMatch(/UNIQUE constraint failed/);
      } else {
        console.log("error in email test: ", error);
      }
    }
  });

  it("should throw an error if the password is empty", async () => {
    const email = "test@mail.com";
    const password = "";
    expect(async () => {
      await insertUser(db, email, password);
    }).toThrow(/password must not be empty/);
  });
});

describe("getUserByEmail", () => {
  it("return a user by a given email", async () => {
    const randomEmail = uuidv7() + "@mail.com";
    const password = "password";
    const userId = await insertUser(db, randomEmail, password);
    const user = await getUserByEmail(db, randomEmail);
    if (user) expect(userId).toEqual(user.id);
  });

  it("return null when their is no user by that email", async () => {
    const randomEmail = uuidv7() + "@mail.com";
    const user = await getUserByEmail(db, randomEmail);
    expect(user).toEqual(null);
  });
});
