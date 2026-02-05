interface IComment {
  content: string;
  postId: string;
  userId: string;
  parentCommentId?: string;
  likes: number;
  isEdited?: boolean;
  editedAt?: Date;
}

interface ICommentWithTimestamps extends IComment {
  _id: string;
  createdAt: Date;
  updatedAt: Date;
}

interface ICommentWithOwner extends ICommentWithTimestamps {
  isOwner: boolean;
}

export type { IComment, ICommentWithTimestamps, ICommentWithOwner };
