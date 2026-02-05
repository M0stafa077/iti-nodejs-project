export const getPasswordResetConfirmationContent = (userName: string): string => {
  return `
    <h2 style="color: #333333; margin-top: 0;">Password Reset Successful ✅</h2>
    <p>Hi ${userName},</p>
    <p>Your password has been successfully reset. You can now log in with your new password.</p>
    <div class="divider"></div>
    <p style="color: #666666; font-size: 14px;">If you didn't make this change, please contact our support team immediately.</p>
    <p>Stay safe!</p>
  `;
};
