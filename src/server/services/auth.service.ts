import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/db";
import { AuthError } from "@/lib/auth";
import { signSession } from "@/lib/jwt";
import { toPublicUser } from "@/server/mappers";
import { User } from "@/server/models/user.model";
import type { PublicUser } from "@/lib/types";
import type { RegisterInput, LoginInput } from "@/server/dto/auth.dto";

const BCRYPT_ROUNDS = 10;

export interface AuthResult {
  user: PublicUser;
  token: string;
}

export const authService = {
  async register(input: RegisterInput): Promise<AuthResult> {
    await connectToDatabase();

    const email = input.email.toLowerCase().trim();
    const existing = await User.findOne({ email }).lean();
    if (existing) {
      throw new AuthError(409, "That email is already registered.", {
        email: "An account with this email already exists.",
      });
    }

    const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
    const doc = await User.create({
      name: input.name.trim(),
      email,
      passwordHash,
      role: input.role,
      agentTitle:
        input.role === "agent"
          ? input.agentTitle?.trim() || "Listing agent"
          : undefined,
    });

    const user = toPublicUser(doc);
    const token = await signSession({
      sub: user.id,
      role: user.role,
      name: user.name,
    });
    return { user, token };
  },

  async login(input: LoginInput): Promise<AuthResult> {
    await connectToDatabase();

    const email = input.email.toLowerCase().trim();
    // passwordHash is `select: false`, so request it explicitly.
    const doc = await User.findOne({ email }).select("+passwordHash");
    // Compare against a dummy hash when the user is missing to blunt timing
    // attacks, and return the same generic message either way.
    const hash = doc?.passwordHash ?? "$2a$10$invalidinvalidinvalidinvalidinv";
    const valid = await bcrypt.compare(input.password, hash);
    if (!doc || !valid) {
      throw new AuthError(401, "Incorrect email or password.");
    }

    const user = toPublicUser(doc);
    const token = await signSession({
      sub: user.id,
      role: user.role,
      name: user.name,
    });
    return { user, token };
  },
};
