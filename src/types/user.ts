import type { UUIDv7 } from "./uuidv7";

export type User = {
  id: UUIDv7;
  email: string;
  password_hash: string;
};
