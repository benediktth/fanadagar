import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY || 're_placeholder');

export async function sendVerificationEmail(email: string, token: string) {
  const verificationUrl = `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/verify?token=${token}`;

  await resend.emails.send({
    from: 'Fanadagar <noreply@fanadagar.is>',
    to: email,
    subject: 'Staðfestu netfangið þitt — Fanadagar',
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #333; padding: 20px;">
          <p>Halló!</p>

          <p>Þú ert næstum því búinn. Smelltu á hnappinn hér að neðan til að staðfesta netfangið þitt og fá tilkynningar um íslenska fanadaga.</p>

          <p style="margin: 30px 0;">
            <a href="${verificationUrl}" style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block; font-weight: bold;">Staðfesta netfang</a>
          </p>

          <p>Ef þú baðst ekki um þetta þá getur þú hunsað þennan póst.</p>

          <p>— Fanadagar 🇮🇸</p>

          <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">

          <p style="font-size: 12px; color: #999;">
            Fanadagar.is
          </p>
        </body>
      </html>
    `,
  });
}

export async function sendDayBeforeNotification(
  email: string,
  flagDayName: string,
  sunrise: string,
  sunset: string,
  subscriptionId: number
) {
  const unsubscribeUrl = `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/unsubscribe?token=${subscriptionId}`;

  await resend.emails.send({
    from: 'Fanadagar <noreply@fanadagar.is>',
    to: email,
    subject: `Fanadagur á morgun 🇮🇸 — ${flagDayName}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #333; padding: 20px;">
          <p>Góðan daginn!</p>

          <p>Á morgun er ${flagDayName}.</p>

          <p style="background: #f5f5f5; padding: 15px; border-left: 3px solid #2563eb; margin: 20px 0;">
            🌅 Settu upp fánann við sólarupprás: <strong>${sunrise}</strong><br>
            🌇 Taktu niður fánann við sólsetur: <strong>${sunset}</strong>
          </p>

          <p>— Fanadagar 🇮🇸</p>

          <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">

          <p style="font-size: 12px; color: #999;">
            Fanadagar.is | <a href="${unsubscribeUrl}" style="color: #999;">Afskrá</a>
          </p>
        </body>
      </html>
    `,
  });
}

export async function sendMorningNotification(
  email: string,
  flagDayName: string,
  sunrise: string,
  sunset: string,
  subscriptionId: number
) {
  const unsubscribeUrl = `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/unsubscribe?token=${subscriptionId}`;

  await resend.emails.send({
    from: 'Fanadagar <noreply@fanadagar.is>',
    to: email,
    subject: 'Kominn tími til að setja upp fánann 🇮🇸',
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #333; padding: 20px;">
          <p>Góðan daginn!</p>

          <p>Í dag er ${flagDayName}.</p>

          <p>Sólarupprás var klukkan ${sunrise} — kominn tími til að setja upp fánann!</p>

          <p style="background: #f5f5f5; padding: 15px; border-left: 3px solid #2563eb; margin: 20px 0;">
            🌇 Mundu að taka hann niður aftur klukkan <strong>${sunset}</strong>.
          </p>

          <p>— Fanadagar 🇮🇸</p>

          <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">

          <p style="font-size: 12px; color: #999;">
            Fanadagar.is | <a href="${unsubscribeUrl}" style="color: #999;">Afskrá</a>
          </p>
        </body>
      </html>
    `,
  });
}

export async function sendEveningNotification(
  email: string,
  sunset: string,
  subscriptionId: number
) {
  const unsubscribeUrl = `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/unsubscribe?token=${subscriptionId}`;

  await resend.emails.send({
    from: 'Fanadagar <noreply@fanadagar.is>',
    to: email,
    subject: 'Kominn tími til að taka niður fánann',
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #333; padding: 20px;">
          <p>Góðan daginn!</p>

          <p>Sólsetur var klukkan ${sunset}.</p>

          <p>Kominn tími til að taka niður fánann. Sjáumst á næsta fanadegi!</p>

          <p>— Fanadagar 🇮🇸</p>

          <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">

          <p style="font-size: 12px; color: #999;">
            Fanadagar.is | <a href="${unsubscribeUrl}" style="color: #999;">Afskrá</a>
          </p>
        </body>
      </html>
    `,
  });
}
