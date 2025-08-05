
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
    const options = {
      name: "__session",
      value: "",
      maxAge: -1,
    };
  
    const response = NextResponse.json({}, { status: 200 });
    response.cookies.set(options);
    return response;
}
