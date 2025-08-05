
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    // Clear the session cookie
    const options = {
      name: "__session",
      value: "",
      maxAge: -1,
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax' as const,
    };

    const response = NextResponse.json({
      success: true,
      message: "Successfully signed out"
    }, { status: 200 });
    response.cookies.set(options);
    return response;
  } catch (error) {
    console.error("Sign-out error:", error);
    return NextResponse.json({
      error: "Failed to sign out"
    }, { status: 500 });
  }
}
