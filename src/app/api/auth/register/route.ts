// POST /api/auth/register: create a donor or receiver account and log them in.
import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { ApiError, handle, parseBody } from "@/lib/api";
import { publicUserSelect } from "@/lib/auth";
import { hashPassword } from "@/lib/password";
import { createSession } from "@/lib/session";
import { registerSchema } from "@/lib/validation";

const EMAIL_TAKEN = "An account with this email already exists.";

export const POST = handle(async (request: Request) => {
  const { password, ...data } = await parseBody(request, registerSchema);

  const existing = await db.user.findUnique({ where: { email: data.email }, select: { id: true } });
  if (existing) throw new ApiError(409, EMAIL_TAKEN);

  let user;
  try {
    user = await db.user.create({
      data: { ...data, passwordHash: await hashPassword(password) },
      select: publicUserSelect,
    });
  } catch (error) {
    // Two sign-ups with the same email at the same moment: the unique index catches it.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new ApiError(409, EMAIL_TAKEN);
    }
    throw error;
  }

  await createSession(user.id);
  return NextResponse.json({ user }, { status: 201 });
});
