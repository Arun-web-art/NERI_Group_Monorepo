/**
 * Generates a unique referral code in format: NERI-AB12CD
 * - 4 letters NERI prefix
 * - 2 uppercase letters
 * - 2 digits
 * - 2 uppercase letters
 */
export function generateReferralCode(): string {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const digits = "0123456789";

  let code = "NERI-";

  // 2 letters
  for (let i = 0; i < 2; i++) {
    code += letters.charAt(Math.floor(Math.random() * letters.length));
  }

  // 2 digits
  for (let i = 0; i < 2; i++) {
    code += digits.charAt(Math.floor(Math.random() * digits.length));
  }

  // 2 letters
  for (let i = 0; i < 2; i++) {
    code += letters.charAt(Math.floor(Math.random() * letters.length));
  }

  return code;
}

/**
 * Calculates the next waitlist rank
 */
export async function calculateWaitlistRank(prisma: any): Promise<number> {
  const maxRank = await prisma.earlyAccessUser.aggregate({
    _max: {
      waitlistRank: true,
    },
  });

  return (maxRank._max.waitlistRank ?? 0) + 1;
}
