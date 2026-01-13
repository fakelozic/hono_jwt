import type { UUIDv7 } from "../types/uuidv7";

export function uuidv7(): UUIDv7 {
  return Bun.randomUUIDv7() as UUIDv7;
}
