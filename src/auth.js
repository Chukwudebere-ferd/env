// Real auth via better-auth (Google + Email code).
// Email codes are sent through the existing sendlib wrapper (src/mailer.js)
// so users only ever see our product branding. Never log codes or keys.
const { betterAuth } = require('better-auth');
const { drizzleAdapter } = require('better-auth/adapters/drizzle');
const { emailOTP } = require('better-auth/plugins');
const { getDb } = require('./db/drizzle');
const schema = require('./db/schema');
const { sendMail } = require('./mailer');
const { allowedOrigins, appOrigin } = require('./origins');

const auth = betterAuth({
  database: drizzleAdapter(getDb(), {
    provider: 'pg',
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),
  secret: process.env.BETTER_AUTH_SECRET,
  // Google's authorized redirect URI uses the custom domain, so better-auth
  // must build callback/session URLs from that origin on Pxxl.
  baseURL: process.env.PXXL_ENV ? appOrigin() : process.env.BETTER_AUTH_URL,
  // Pxxl/Cloudflare terminates TLS upstream; x-forwarded-for is not forwarded
  // to the container. Read the proxy's client-IP header so better-auth can
  // bucket rate limits per visitor instead of one shared global bucket.
  advanced: {
    ipAddress: {
      ipAddressHeaders: ['cf-connecting-ip', 'x-real-ip', 'x-forwarded-for'],
    },
  },
  trustedOrigins: allowedOrigins(),
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    },
  },
  plugins: [
    emailOTP({
      otpLength: Number(process.env.OTP_LENGTH) || 6,
      expiresIn: (Number(process.env.OTP_TTL_MINUTES) || 30) * 60,
      async sendVerificationOTP({ email, otp, type }) {
        const subject =
          type === 'sign-in'
            ? 'Your env sign-in code'
            : type === 'email-verification'
              ? 'Verify your env email'
              : 'Your env verification code';
        await sendMail({
          to: email,
          subject,
          html: `<p>Hi,</p><p>Your env code is <strong>${otp}</strong>. It expires soon. If you did not request it, you can ignore this email.</p><p>Thanks,<br>env</p>`,
          text: `Hi,\n\nYour env code is ${otp}. It expires soon. If you did not request it, you can ignore this email.\n\nThanks,\nenv`,
        });
      },
    }),
  ],
});

module.exports = { auth };
