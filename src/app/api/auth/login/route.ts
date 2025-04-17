import { NextResponse } from "next/server";
import { getAccessToken } from "@/lib/jwt";
import redis from "@/lib/redis";

export async function POST(request: Request) {
  try {
    const { email, password, rememberMe } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { status: false, message: "Email and password are required." },
        { status: 400 }
      );
    }

    // Verify credentials
    const verifyResponse = await fetch(
      `${process.env.USER_MANAGEMENT_URL}/verify`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      }
    );

    const userData = await verifyResponse.json();

    if (!verifyResponse.ok) {
      return NextResponse.json(
        { status: false, message: "Email or password is incorrect." },
        { status: 400 }
      );
    }

    const token = getAccessToken({ username: email, user: userData });

    // Calculate cookie expiry
    const cookieMaxAge = rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 3; // 30 days : 3 hours

    // Store session in Redis
    await redis.set(
      `session:${userData.user_id}`,
      JSON.stringify(token),
      "EX",
      cookieMaxAge
    );

    // Create response with cookies
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: cookieMaxAge,
    };

    const response = new NextResponse(
      JSON.stringify({
        status: true,
        message: "Successfully logged in!",
        data: { token, user_id: userData.user_id },
      }),
      {
        status: 200,
        headers: new Headers({
          "Content-Type": "application/json",
          "Set-Cookie": [
            `jwt=${token.access_token}; Path=/; ${Object.entries(cookieOptions)
              .map(([key, value]) => `${key}=${value}`)
              .join("; ")}`,
            rememberMe
              ? `remember_me=true; Path=/; HttpOnly; Max-Age=${cookieMaxAge}`
              : "",
          ].filter(Boolean).join(", "),
        }),
      }
    );

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { status: false, message: "Login failed." },
      { status: 500 }
    );
  }
}
