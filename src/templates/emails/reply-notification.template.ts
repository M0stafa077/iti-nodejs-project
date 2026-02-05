interface ReplyNotificationParams {
  commentAuthorName: string;
  replierName: string;
  commentContent: string;
  replyContent: string;
  commentUrl: string;
}

export const getReplyNotificationContent = (
  params: ReplyNotificationParams
): string => {
  const {
    commentAuthorName,
    replierName,
    commentContent,
    replyContent,
    commentUrl
  } = params;

  return `
    <h2 style="color: #333333; margin-top: 0;">New Reply to Your Comment 💬</h2>
    <p>Hi ${commentAuthorName},</p>
    <p><strong>${replierName}</strong> replied to your comment:</p>
    <div class="comment-box">
      <p><strong>Your comment:</strong></p>
      <p>${commentContent}</p>
    </div>
    <div class="comment-box" style="border-left-color: #764ba2;">
      <p><strong>${replierName}'s reply:</strong></p>
      <p>${replyContent}</p>
    </div>
    <div style="text-align: center;">
      <a href="${commentUrl}" class="button">View Reply</a>
    </div>
    <div class="divider"></div>
    <p style="color: #666666; font-size: 14px;">You're receiving this email because someone replied to your comment.</p>
  `;
};
