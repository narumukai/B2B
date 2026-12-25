// FAST2SMS_API_KEY இருந்தால் SMS; இல்லையென்றால் OTP terminal / log-ல்
export async function sendOtpSms(phone, otp) {
  const key = process.env.FAST2SMS_API_KEY;
  if (!key) {
    console.log(`DEV OTP for ${phone}: ${otp}`);
    return;
  }
  const res = await fetch("https://www.fast2sms.com/dev/bulkV2", {
    method: "POST",
    headers: { authorization: key, "Content-Type": "application/json" },
    body: JSON.stringify({
      route: "q",
      message: `Your InjectionHub verification code is ${otp}. Valid for 5 minutes.`,
      numbers: phone,
    }),
    signal: AbortSignal.timeout(15000),
  });
  const data = await res.json().catch(() => ({}));
  if (!data.return) throw new Error(`SMS failed: ${data.message || res.status}`);
}
