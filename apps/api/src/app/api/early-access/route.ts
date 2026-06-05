import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { earlyAccessSchema } from "@/lib/schemas";
import { generateReferralCode, calculateWaitlistRank } from "@/lib/waitlist";
import { sendWelcomeEmailWithRank } from "@/lib/resend";
import { logger } from "@/lib/logger";

const prisma = new PrismaClient();

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return NextResponse.json({}, { headers });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Validate input using schema
    const validationResult = earlyAccessSchema.safeParse(body);
    if (!validationResult.success) {
      logger.warn("Invalid early access input", {
        errors: validationResult.error.flatten(),
      });
      return NextResponse.json(
        {
          success: false,
          error: "Invalid input. Please check your form.",
        },
        { status: 400, headers }
      );
    }

    const { name, email, sport, phone, source } = validationResult.data;

    // Check for duplicate email (case-insensitive)
    const existingUser = await prisma.earlyAccessUser.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (existingUser) {
      // Track duplicate attempt
      await prisma.analyticsEvent.create({
        data: {
          event: "duplicate_email_attempt",
          properties: {
            email: email.toLowerCase(),
            existingRank: existingUser.waitlistRank,
          },
        },
      });

      return NextResponse.json(
        {
          success: false,
          error: "You are already on the waitlist.",
          duplicate: true,
        },
        { status: 409, headers }
      );
    }

    // Generate unique referral code
    let referralCode: string;
    let attempts = 0;
    const maxAttempts = 5;

    do {
      referralCode = generateReferralCode();
      const existing = await prisma.earlyAccessUser.findUnique({
        where: { referralCode },
      });
      if (!existing) break;
      attempts++;
    } while (attempts < maxAttempts);

    if (attempts >= maxAttempts) {
      logger.error("Failed to generate unique referral code");
      return NextResponse.json(
        {
          success: false,
          error: "An unexpected error occurred. Please try again.",
        },
        { status: 500, headers }
      );
    }

    // Calculate waitlist rank
    const waitlistRank = await calculateWaitlistRank(prisma);

    // Create early access user
    const user = await prisma.earlyAccessUser.create({
      data: {
        name,
        email: email.toLowerCase(),
        sport,
        phone: phone || undefined,
        source: source || "website",
        waitlistRank,
        referralCode,
        status: "pending",
        welcomeEmailSent: false,
      },
    });

    // Track analytics
    await prisma.analyticsEvent.create({
      data: {
        event: "waitlist_joined",
        properties: {
          userId: user.id,
          email: email.toLowerCase(),
          sport,
          source,
          waitlistRank,
        },
      },
    });

    // Send welcome email
    try {
      await sendWelcomeEmailWithRank(
        email.toLowerCase(),
        name,
        waitlistRank,
        referralCode,
        sport
      );

      // Mark email as sent
      await prisma.earlyAccessUser.update({
        where: { id: user.id },
        data: { welcomeEmailSent: true },
      });

      // Track email sent
      await prisma.analyticsEvent.create({
        data: {
          event: "email_sent",
          properties: {
            userId: user.id,
            email: email.toLowerCase(),
            type: "welcome",
          },
        },
      });
    } catch (emailError) {
      logger.error("Failed to send welcome email", {
        userId: user.id,
        email: email.toLowerCase(),
        error: emailError instanceof Error ? emailError.message : String(emailError),
      });

      // Track email failure
      await prisma.analyticsEvent.create({
        data: {
          event: "email_failed",
          properties: {
            userId: user.id,
            email: email.toLowerCase(),
            type: "welcome",
            reason: emailError instanceof Error ? emailError.message : "Unknown",
          },
        },
      });
    }

    logger.info("Early access user created", {
      userId: user.id,
      email: email.toLowerCase(),
      waitlistRank,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Successfully joined waitlist",
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          waitlistRank: user.waitlistRank,
          referralCode: user.referralCode,
          sport: user.sport,
        },
      },
      { status: 201, headers }
    );
  } catch (error) {
    logger.error("Early access route error", {
      error: error instanceof Error ? error.message : String(error),
    });

    // Track API error
    await prisma.analyticsEvent.create({
      data: {
        event: "api_error",
        properties: {
          endpoint: "/api/early-access",
          error: error instanceof Error ? error.message : String(error),
        },
      },
    }).catch(() => {
      // Ignore analytics tracking errors
    });

    return NextResponse.json(
      {
        success: false,
        error: "An unexpected error occurred. Please try again.",
      },
      { status: 500, headers }
    );
  }
}
