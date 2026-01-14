import nodemailer from 'nodemailer'
import {
  CLIENT_ORIGIN,
  EMAIL_FROM,
  SMTP_HOST,
  SMTP_PORT,
  SMTP_SECURE,
  SMTP_USER,
  SMTP_PASS,
  BRAND_NAME,
} from '../config/env.js'

let transporter

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT) || 587,
      secure: SMTP_SECURE === 'true' || SMTP_PORT === '465',
      auth:
        SMTP_USER && SMTP_PASS
          ? {
              user: SMTP_USER,
              pass: SMTP_PASS,
            }
          : undefined,
    })
  }
  return transporter
}

function baseTemplate({ subject, preheader, contentHtml }) {
  const safeSubject = subject || BRAND_NAME
  const safePreheader = preheader || ''

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charSet="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${safeSubject}</title>
    <style>
      body { margin:0; padding:0; background-color:#0f172a; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif; }
      .container { max-width:600px; margin:0 auto; padding:24px 16px; }
      .card { background:#020617; border-radius:16px; padding:24px 20px; border:1px solid rgba(148,163,184,0.35); color:#e5e7eb; }
      .brand { font-size:18px; font-weight:600; letter-spacing:0.08em; text-transform:uppercase; color:#fb7185; }
      .footer { margin-top:16px; font-size:11px; color:#9ca3af; line-height:1.5; }
      .muted { color:#9ca3af; font-size:13px; }
      a { color:#38bdf8; }
      .btn { display:inline-block; padding:10px 18px; border-radius:999px; background:linear-gradient(90deg,#fb7185,#a855f7,#38bdf8); color:#f9fafb; text-decoration:none; font-size:14px; font-weight:600; }
      h1 { font-size:22px; margin:0 0 10px; color:#f9fafb; }
      h2 { font-size:18px; margin:18px 0 6px; color:#e5e7eb; }
      p { font-size:14px; line-height:1.6; margin:6px 0; }
      ul { padding-left:18px; margin:8px 0; }
      li { margin:4px 0; }
    </style>
  </head>
  <body>
    <span style="display:none;visibility:hidden;opacity:0;height:0;width:0;overflow:hidden">${safePreheader}</span>
    <div class="container">
      <div class="card">
        <div class="brand">${BRAND_NAME}</div>
        <div style="margin-top:14px;">${contentHtml}</div>
        <div class="footer">
          <p>
            You are receiving this email because you have an account on ${BRAND_NAME}.
            If you did not request this, you can safely ignore it.
          </p>
          <p>
            ${BRAND_NAME} • Online collectibles &amp; 3D printing studio • <a href="${CLIENT_ORIGIN}">${CLIENT_ORIGIN}</a>
          </p>
          <p>
            This is a transactional message. To stop receiving account alerts, you can close your account in your profile settings.
          </p>
        </div>
      </div>
    </div>
  </body>
</html>`
}

export async function sendEmail({ to, subject, preheader, html }) {
  // Validate SMTP configuration
  if (!SMTP_USER || !SMTP_PASS) {
    throw new Error(
      'SMTP credentials not configured. Please set SMTP_USER and SMTP_PASS environment variables.',
    )
  }

  if (!SMTP_HOST || SMTP_HOST === 'localhost') {
    throw new Error(
      'SMTP host not configured. Please set SMTP_HOST environment variable (e.g., smtp.gmail.com).',
    )
  }

  const transport = getTransporter()
  const message = {
    from: EMAIL_FROM,
    to,
    subject,
    html: baseTemplate({ subject, preheader, contentHtml: html }),
  }

  try {
    const info = await transport.sendMail(message)
    console.log('Email sent successfully:', {
      to,
      subject,
      messageId: info.messageId,
    })
    return info
  } catch (error) {
    console.error('Email sending failed:', {
      to,
      subject,
      error: error.message,
      code: error.code,
      response: error.response,
    })
    throw error
  }
}

export function passwordResetEmail({ resetUrl }) {
  return {
    subject: 'Reset your password',
    preheader: 'A request was made to reset your password.',
    html: `<h1>Reset your password</h1>
<p>We received a request to reset the password for your ${BRAND_NAME} account.</p>
<p>Click the button below to choose a new password. This link will expire in 15 minutes.</p>
<p style="margin:18px 0;"><a class="btn" href="${resetUrl}">Reset password</a></p>
<p class="muted">If you did not request this, you can safely ignore this email and your password will stay the same.</p>`,
  }
}

export function passwordChangedEmail() {
  return {
    subject: 'Your password was changed',
    preheader: 'Your account password was recently updated.',
    html: `<h1>Password changed</h1>
<p>The password for your ${BRAND_NAME} account has just been changed.</p>
<p>If this was you, no further action is needed.</p>
<p>If you did not make this change, please reset your password immediately and contact support.</p>`,
  }
}

export function welcomeEmail({ name }) {
  return {
    subject: `Welcome to ${BRAND_NAME}`,
    preheader: 'Your account is ready – start exploring new collectibles.',
    html: `<h1>Welcome, ${name || 'collector'}.</h1>
<p>Thanks for creating an account with ${BRAND_NAME}. You can now save your details, track your orders and leave reviews.</p>
<p>Whenever you are ready, browse our latest figures and limited drops.</p>
<p style="margin:18px 0;"><a class="btn" href="${CLIENT_ORIGIN}">Start shopping</a></p>`,
  }
}

export function emailVerificationEmail({ verifyUrl }) {
  return {
    subject: 'Confirm your email address',
    preheader: 'One quick step to secure your account.',
    html: `<h1>Verify your email</h1>
<p>Please confirm that this is the correct email address for your ${BRAND_NAME} account.</p>
<p style="margin:18px 0;"><a class="btn" href="${verifyUrl}">Verify email</a></p>
<p class="muted">If you did not create an account, you can ignore this message.</p>`,
  }
}

export function orderPlacedEmail({ orderId, total, items, shippingAddress, paymentMethod }) {
  const itemsHtml = Array.isArray(items)
    ? `<ul>${items
        .map(
          (item) =>
            `<li>${item.quantity || 1} × ${item.name || 'Item'} — Rs ${Number(item.price || 0).toFixed(2)}</li>`,
        )
        .join('')}</ul>`
    : ''

  const addressLines = [
    shippingAddress?.fullName,
    shippingAddress?.addressLine1,
    shippingAddress?.addressLine2,
    `${shippingAddress?.city || ''} ${shippingAddress?.state || ''}`.trim(),
    `${shippingAddress?.postalCode || ''} ${shippingAddress?.country || ''}`.trim(),
  ]
    .filter(Boolean)
    .join('<br />')

  return {
    subject: `Order ${orderId} confirmed`,
    preheader: 'We have received your order and started processing it.',
    html: `<h1>Thank you for your order</h1>
<p>Your order <strong>${orderId}</strong> has been received.</p>
<h2>Order summary</h2>
${itemsHtml}
<p><strong>Total:</strong> Rs ${Number(total || 0).toFixed(2)}</p>
<p><strong>Payment method:</strong> ${paymentMethod || 'Not specified'}</p>
<h2>Shipping to</h2>
<p>${addressLines || 'No shipping address available.'}</p>`,
  }
}

export function orderStatusEmail({ orderId, status }) {
  return {
    subject: `Order ${orderId} is now ${status}`,
    preheader: 'Your order status has been updated.',
    html: `<h1>Order update</h1>
<p>Your order <strong>${orderId}</strong> is now marked as <strong>${status}</strong>.</p>
<p>You can see the latest details any time from your account orders page.</p>`,
  }
}

export function orderCancelledEmail({ orderId }) {
  return {
    subject: `Order ${orderId} has been cancelled`,
    preheader: 'Your order was cancelled.',
    html: `<h1>Order cancelled</h1>
<p>Your order <strong>${orderId}</strong> has been cancelled.</p>
<p>If you did not request this, please reach out to support.</p>`,
  }
}

export function refundEmails({ orderId, mode }) {
  if (mode === 'initiated') {
    return {
      subject: `Refund initiated for order ${orderId}`,
      preheader: 'We have started processing your refund.',
      html: `<h1>Refund initiated</h1>
<p>We have started processing a refund for order <strong>${orderId}</strong>.</p>
<p>Depending on your payment provider, it can take a few working days to appear on your statement.</p>`,
    }
  }
  return {
    subject: `Refund completed for order ${orderId}`,
    preheader: 'Your refund has been completed.',
    html: `<h1>Refund completed</h1>
<p>The refund for order <strong>${orderId}</strong> is now complete.</p>
<p>If you have any questions about the amount or timing, reply to this email and we will help.</p>`,
  }
}

export function emailChangedEmail({ oldEmail, newEmail }) {
  return {
    subject: 'Your email address was updated',
    preheader: 'The sign-in email for your account has changed.',
    html: `<h1>Email address changed</h1>
<p>The email on your ${BRAND_NAME} account has been changed from <strong>${oldEmail}</strong> to <strong>${newEmail}</strong>.</p>
<p>If this was not you, please reset your password immediately and contact support.</p>`,
  }
}

export function newLoginAlertEmail({ ip, userAgent, time }) {
  return {
    subject: 'New login to your account',
    preheader: 'We noticed a sign-in from a new device or location.',
    html: `<h1>New login detected</h1>
<p>Your ${BRAND_NAME} account was just used to sign in.</p>
<p><strong>Time:</strong> ${time}</p>
<p><strong>IP address:</strong> ${ip || 'Unknown'}</p>
<p><strong>Device:</strong> ${userAgent || 'Unknown device'}</p>
<p>If this was you, you can ignore this email. If not, we recommend resetting your password and reviewing your account activity.</p>`,
  }
}
