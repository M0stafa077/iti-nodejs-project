export const getWelcomeEmailContent = (userName: string): string => {
  return `
    <h2 style="color: #333333; margin-top: 0;">Welcome, ${userName}! 🎉</h2>
    <p>Thank you for joining our community! We're excited to have you on board.</p>
    <p>You can now start exploring all the features we have to offer:</p>
    <ul style="color: #555555; padding-left: 20px;">
      <li>Create and share posts</li>
      <li>Engage with the community through comments</li>
      <li>Connect with other users</li>
    </ul>
    <div class="divider"></div>
    <p>If you have any questions, feel free to reach out to our support team.</p>
    <p>Happy exploring!</p>
  `;
};
