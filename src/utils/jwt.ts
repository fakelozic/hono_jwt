import { sign } from "hono/jwt";
import { envConfig } from "./config";
import { type CookieOptions } from "hono/utils/cookie";

export const AUTH_TOKEN = "authToken";

export const generateToken = async (userId: string) => {
  const secret = envConfig.JWT_SECRET;
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    sub: userId,
    iat: now,
    exp: now + 1 * 60 * 60,
  };
  const token = await sign(payload, secret);
  return token;
};

export const cookieOpts = {
  httpOnly: true,
  secure: envConfig.NODE_ENV === "production" ? true : false,
  sameSite: "Lax", // or Strict
  path: "/",
  maxAge: 3600, // 1 hour
} as CookieOptions;
