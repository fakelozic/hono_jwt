import { uuidv7 } from "../utils/uuidv7";

export const signupReq = (email: string, password: string) => {
  return new Request("http://localhost:8080/api/signup", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: email,
      password: password,
    }),
  });
};

export const loginReq = (email: string, password: string) => {
  return new Request("http://localhost:8080/api/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: email,
      password: password,
    }),
  });
};

export const logoutReq = () => {
  return new Request("http://localhost:8080/api/logout", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
  });
};
