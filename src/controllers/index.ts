export * from './auth.controller';
export * from './user.controller';
export * from './post.controller';
export * from './donation.controller';
export * from './comment.controller';
export * from './like.controller';

import * as authController from './auth.controller';
import * as userController from './user.controller';
import * as postController from './post.controller';
import * as donationController from './donation.controller';
import * as commentController from './comment.controller';
import * as likeController from './like.controller';

export {
  authController,
  userController,
  postController,
  donationController,
  commentController,
  likeController
};
