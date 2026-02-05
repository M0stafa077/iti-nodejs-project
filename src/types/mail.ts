interface SendMailInput {
  to: string | string[];
  subject: string;
  text?: string;
  html?: string;
}

interface EmailUser {
  name: string;
  email: string;
}

interface EmailPost {
  title: string;
  _id: string;
}

interface EmailComment {
  content: string;
  _id: string;
}

export { SendMailInput, EmailUser, EmailPost, EmailComment };
