import nodemailer, { Transporter } from 'nodemailer';
import { EmailComment, EmailPost, EmailUser, SendMailInput } from '@/types';
import {
  getEmailTemplate,
  getWelcomeEmailContent,
  getPasswordResetEmailContent,
  getPasswordResetConfirmationContent,
  getCommentNotificationContent,
  getReplyNotificationContent
} from '@/templates/emails';
import PQueue from 'p-queue';

let transporter: Transporter;
const mailConfig = validateMailConfig();
const queue = new PQueue({ concurrency: 1, intervalCap: 10, interval: 1000 });

function initMailService() {
  transporter = createTransporter();
}

function validateMailConfig() {
  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const mailFromName = process.env.MAIL_FROM_NAME;
  const mailFromAddress = process.env.MAIL_FROM_ADDRESS;

  if (!host || !port || !user || !pass || !mailFromName || !mailFromAddress) {
    throw new Error(
      'SMTP_HOST or SMTP_PORT or SMTP_USER or SMTP_PASS or MAIL_FROM_NAME or MAIL_FROM_ADDRESS is not defined'
    );
  }

  return { host, port, user, pass, mailFromName, mailFromAddress };
}

function createTransporter(): Transporter {
  const { host, port, user, pass } = mailConfig;

  const transporter = nodemailer.createTransport({
    host,
    port: Number(port),
    secure: false,
    auth: { user, pass }
  });

  transporter
    .verify()
    .then(() => console.log('SendGrid SMTP ready'))
    .catch((err) => {
      throw new Error('SendGrid SMTP error', { cause: err });
    });

  return transporter;
}

async function sendEmail(data: SendMailInput): Promise<void> {
  const { to, subject, text, html } = data;

  const mailOptions = {
    from: {
      name: mailConfig.mailFromName,
      address: mailConfig.mailFromAddress
    },
    to,
    subject,
    text,
    html
  };

  await transporter.sendMail(mailOptions);
}

function enqueueEmail(data: SendMailInput) {
  return queue.add(() => sendEmail(data).catch((err) => console.error(err)));
}

async function sendWelcomeEmail(user: EmailUser): Promise<void> {
  const htmlContent = getEmailTemplate(getWelcomeEmailContent(user.name));

  await enqueueEmail({
    to: user.email,
    subject: 'Welcome to Your App Name! 🎉',
    text: `Welcome, ${user.name}! Thank you for joining our community.`,
    html: htmlContent
  });
}

async function sendPasswordResetEmail(
  user: EmailUser,
  resetToken: string
): Promise<void> {
  const frontendUrl = process.env.FRONTEND_URL;

  const resetUrl = `${frontendUrl}/reset-password?token=${resetToken}`;
  const htmlContent = getEmailTemplate(
    getPasswordResetEmailContent(user.name, resetUrl)
  );

  await enqueueEmail({
    to: user.email,
    subject: 'Password Reset Request',
    text: `Hi ${user.name}, click this link to reset your password: ${resetUrl}`,
    html: htmlContent
  });
}

async function sendPasswordResetConfirmation(user: EmailUser): Promise<void> {
  const htmlContent = getEmailTemplate(
    getPasswordResetConfirmationContent(user.name)
  );

  await enqueueEmail({
    to: user.email,
    subject: 'Password Reset Successful',
    text: `Hi ${user.name}, your password has been successfully reset.`,
    html: htmlContent
  });
}

async function sendCommentNotification(
  postAuthor: EmailUser,
  commenter: EmailUser,
  post: EmailPost,
  comment: EmailComment
): Promise<void> {
  const postUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/posts/${post._id}`;
  const htmlContent = getEmailTemplate(
    getCommentNotificationContent({
      postAuthorName: postAuthor.name,
      commenterName: commenter.name,
      postTitle: post.title,
      commentContent: comment.content,
      postUrl
    })
  );

  await enqueueEmail({
    to: postAuthor.email,
    subject: `New comment on "${post.title}"`,
    text: `${commenter.name} commented on your post "${post.title}": ${comment.content}`,
    html: htmlContent
  });
}

async function sendReplyNotification(
  commentAuthor: EmailUser,
  replier: EmailUser,
  comment: EmailComment,
  reply: EmailComment
): Promise<void> {
  const commentUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/comments/${comment._id}`;
  const htmlContent = getEmailTemplate(
    getReplyNotificationContent({
      commentAuthorName: commentAuthor.name,
      replierName: replier.name,
      commentContent: comment.content,
      replyContent: reply.content,
      commentUrl
    })
  );

  await enqueueEmail({
    to: commentAuthor.email,
    subject: `${replier.name} replied to your comment`,
    text: `${replier.name} replied to your comment: ${reply.content}`,
    html: htmlContent
  });
}

export {
  initMailService,
  enqueueEmail,
  sendWelcomeEmail,
  sendPasswordResetEmail,
  sendPasswordResetConfirmation,
  sendCommentNotification,
  sendReplyNotification
};
