import connectDB from "@/lib/db";
import User from "@/models/User";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { createSessionToken, sessionCookie } from "@/lib/session";

export async function POST(req: Request) {
  try {
    await connectDB();

    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({
        success: false,
        message: "Email and password required",
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return NextResponse.json({
        success: false,
        message: "User not found",
      });
    }

const storedPassword = user.password;

let isMatch = false;

if (
  storedPassword.startsWith("$2a$") ||
  storedPassword.startsWith("$2b$") ||
  storedPassword.startsWith("$2y$")
) {
  // Existing bcrypt password
  isMatch = await bcrypt.compare(password, storedPassword);
} else {
  // Legacy plain-text password
  isMatch = password === storedPassword;

  // Upgrade to bcrypt after successful login
  if (isMatch) {
    user.password = await bcrypt.hash(password, 10);
    await user.save();
  }
}

if (!isMatch) {
  return NextResponse.json({
    success: false,
    message: "Invalid password",
  });
}
    if (!isMatch) {
      return NextResponse.json({
        success: false,
        message: "Invalid password",
      });
    }

    const response = NextResponse.json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
      },
    });
    response.cookies.set(sessionCookie.name, createSessionToken(user._id.toString()), sessionCookie.options);
    return response;

  } catch (error) {
    console.error("LOGIN ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}
