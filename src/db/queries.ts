import { Database } from "bun:sqlite";
import type { UUIDv7 } from "../types/uuidv7";
import { uuidv7 } from "../utils/uuidv7";
import type { User } from "../types/user";

export const insertUser = async (
  db: Database,
  email: string,
  password: string
) => {
  const passwordHash = await Bun.password.hash(password);

  const insetQuery = db.query(
    `
        INSERT INTO users (id, email, password_hash)
        VALUES (?, ?, ?)
        RETURNING id
        `
  );

  const user = insetQuery.get(uuidv7(), email, passwordHash) as User;
  return user.id;
};

export const getUserByEmail = async (db: Database, email: string) => {
  const getQuery = db.query(
    `
      SELECT * from users WHERE email = ?
    `
  );

  const user = getQuery.get(email) as User | null;
  return user;
};

export const getUserById = async (db: Database, id: UUIDv7) => {
  const userQuery = db.query(`SELECT * from users WHERE id = ?`);

  const user = userQuery.get(id) as User | null;
  return user;
};
