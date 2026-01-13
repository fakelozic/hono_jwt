import { deleteCookie, setCookie } from "hono/cookie";
import { AUTH_TOKEN, cookieOpts, generateToken } from "../utils/jwt";
import { dbConn } from "../db/db";
import { signupValidator } from "../schemas/signup-schema";
import { getUserByEmail, getUserById, insertUser } from "../db/queries";
import { Hono } from "hono";
import { loginValidator } from "../schemas/login-schema";
import { envConfig } from "../utils/config";

export const authRoutes = new Hono()
  .post("/signup", signupValidator, async (c) => {
    const db = dbConn();
    // validate the user's input
    const { email, password } = c.req.valid("json");

    // insert the user into the db
    try {
      const userId = await insertUser(db, email, password);

      // gen a JWT token
      const token = await generateToken(userId);

      // put the JWT into a cookie
      setCookie(c, AUTH_TOKEN, token, cookieOpts);

      // send success response
      return c.json(
        {
          message: "user register successfully",
          user: { id: userId, email: email },
        },
        201
      );
    } catch (error) {
      // send a error message
      if (
        error instanceof Error &&
        error.message.includes("UNIQUE constraint failed")
      ) {
        return c.json({ errors: ["Email already exists"] }, 409);
      }
      console.error("signup error:", error);
      return c.json({ errors: ["Internal server error"] }, 500);
    }
  })
  .post("/login", loginValidator, async (c) => {
    const db = dbConn();
    // validate user input
    const { email, password } = c.req.valid("json");
    try {
      // query user by email
      const user = await getUserByEmail(db, email);
      if (!user) {
        return c.json({ errors: ["Invalid credentials"] }, 401);
      }

      // verify password matches
      const isPasswordMatch = await Bun.password.verify(
        password,
        user.password_hash
      );

      // if doesn't math then return 401
      if (!isPasswordMatch) {
        return c.json({ errors: ["Invalid credentials"] }, 401);
      }
      // if match gen JWT
      const token = await generateToken(user.id);

      // put the JWT into a cookie
      setCookie(c, AUTH_TOKEN, token, cookieOpts);

      // send success
      return c.json(
        {
          message: "user login successfully",
          user: { id: user.id, email: email },
        },
        200
      );
    } catch (error) {
      // send error
      console.log(error);
      return c.json({ errors: ["Internal server error"] }, 500);
    }
  })
  .post("/logout", async (c) => {
    deleteCookie(c, AUTH_TOKEN, {
      path: "/",
      secure: envConfig.NODE_ENV === "production" ? true : false,
      sameSite: "Lax",
      httpOnly: true,
    });
    return c.json({ message: "Logout Successful" });
  })
  .get("/auth/me", async (c) => {
    const payload = c.get("jwtPayload");
    const db = dbConn();
    try {
      // fetch user by id
      const user = await getUserById(db, payload.sub);
      if (!user) {
        return c.json({ errors: "User not found" }, 404);
      }
      // send success with user data
      return c.json({ id: user.id, email: user.email });
    } catch (error) {
      //send an error
      console.log("error fetching user data: ", error);
      return c.json({ error: "Internal server Error" }, 500);
    }
  });
