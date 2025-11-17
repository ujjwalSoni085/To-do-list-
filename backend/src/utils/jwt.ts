import jwt, { Secret, SignOptions } from "jsonwebtoken";
import { env } from "../config/env";

interface TokenPayload {
  id: string;
  email: string;
}

export const createJwtToken = (payload: TokenPayload): string => {
  const secret: Secret = env.jwtSecret;
  const expiresIn = env.jwtExpiresIn as SignOptions["expiresIn"];
  const options: SignOptions = { expiresIn };
  return jwt.sign(payload, secret, options);
};

