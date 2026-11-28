// POST /api/profile/password: change password. Needs the current password.
import { NextResponse } from "next/server";
import { handle, parseBody } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { changePassword, changePasswordSchema } from "@/lib/users";

export const POST = handle(async (request: Request) => {
  const user = await requireUser();
  const input = await parseBody(request, changePasswordSchema);
  await changePassword(user.id, input);
  return NextResponse.json({ ok: true });
});
