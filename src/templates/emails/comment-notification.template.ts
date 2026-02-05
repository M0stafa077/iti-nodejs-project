interface CommentNotificationParams {
  postAuthorName: string;
  commenterName: string;
  postTitle: string;
  commentContent: string;
  postUrl: string;
}

export const getCommentNotificationContent = (
  params: CommentNotificationParams
): string => {
  const { postAuthorName, commenterName, postTitle, commentContent, postUrl } =
    params;

  return `
    <h2 style="color: #333333; margin-top: 0;">New Comment on Your Post 💬</h2>
    <p>Hi ${postAuthorName},</p>
    <p><strong>${commenterName}</strong> commented on your post "<strong>${postTitle}</strong>":</p>
    <div class="comment-box">
      <p>${commentContent}</p>
    </div>
    <div style="text-align: center;">
      <a href="${postUrl}" class="button">View Comment</a>
    </div>
    <div class="divider"></div>
    <p style="color: #666666; font-size: 14px;">You're receiving this email because you're the author of this post.</p>
  `;
};
