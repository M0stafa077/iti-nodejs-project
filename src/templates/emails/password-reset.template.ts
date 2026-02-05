export const getPasswordResetEmailContent = (
  userName: string,
  resetUrl: string
): string => {
  return `
    <h2 style="color: #333333; margin-top: 0;">Password Reset Request 🔒</h2>
    <p>Hi ${userName},</p>
    <p>We received a request to reset your password. Click the button below to create a new password:</p>
    <div style="text-align: center;">
      <a href="${resetUrl}" class="button">Reset Password</a>
    </div>
    <p style="color: #666666; font-size: 14px;">This link will expire in 1 hour for security reasons.</p>
    <div class="divider"></div>
    <p style="color: #666666; font-size: 14px;">If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.</p>
    <p style="color: #999999; font-size: 12px; word-break: break-all;">Or copy this link: ${resetUrl}</p>
  `;
};
