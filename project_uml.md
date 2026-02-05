# Project UML Diagram

Here is the UML diagram representing the project structure including Models, Services, and Controllers.

```mermaid
classDiagram

    %% Models
    class User {
        +String name
        +String email
        +String password
        +String role
        +Number age
        +String profilePicture
        +String profilePictureFileId
        +Date createdAt
        +Date updatedAt
    }

    class Post {
        +String title
        +String content
        +String author
        +String[] tags
        +Boolean published
        +Number likes
        +ObjectId userId
        +IPostImage[] images
        +Date createdAt
        +Date updatedAt
    }

    class IPostImage {
        +String url
        +String fileId
    }
    Post *-- IPostImage : contains

    class Donation {
        +String sessionId
        +String orderId
        +Number amount
        +String status
        +String sessionURL
        +Object webhookData
        +Date createdAt
        +Date updatedAt
    }

    class Comment {
        +String content
        +ObjectId postId
        +ObjectId userId
        +ObjectId parentCommentId
        +Number likes
        +Boolean isEdited
        +Date editedAt
        +Date createdAt
        +Date updatedAt
    }

    %% Relationships
    User "1" -- "0..*" Post : has (userId ref)
    User "1" -- "0..*" Comment : writes
    Post "1" -- "0..*" Comment : has
    Comment "0..1" -- "0..*" Comment : replies (parentCommentId ref)

    %% Services
    class UserService {
        +create(userData)
        +findAll(options)
        +findById(id)
        +findByEmail(email)
        +update(id, updateData)
        +deleteById(id)
        +updateProfilePicture(userId, url, fileId)
        +removeProfilePicture(userId)
    }

    class PostService {
        +create(postData)
        +findAll(options)
        +findById(id)
        +update(id, updateData)
        +deleteById(id)
        +addImages(postId, images)
        +removePostImage(postId, imageId)
    }

    class ImageKitService {
        +uploadImage(file, folder, fileName)
        +deleteImage(fileId)
        +getImageUrl(src, transformationString)
    }

    class AuthService {
        +signup(user)
    }

    class DonationService {
        +getKashierApiClient()
        +createPaymentSession(amount)
        +createDonation(donationData)
        +handleWebhook(data, signatureHeader)
        +updateDonationStatus(body)
    }

    class CommentService {
        +createComment(data, userId)
        +getCommentsForPost(query, userId)
        +getCommentById(id, userId)
        +updateCommentById(id, data, userId)
        +deleteCommentById(id, userId)
    }

    %% Service -> Model Dependencies
    UserService ..> User : uses
    PostService ..> Post : uses
    AuthService ..> User : uses
    DonationService ..> Donation : uses
    CommentService ..> Comment : uses
    CommentService ..> Post : checks existence

    %% Controllers
    class UserController {
        +createUser(req, res)
        +getAllUsers(req, res)
        +getUserById(req, res)
        +updateUser(req, res)
        +deleteUser(req, res)
        +uploadProfilePicture(req, res)
        +deleteProfilePicture(req, res)
    }

    class PostController {
        +createPost(req, res)
        +getAllPosts(req, res)
        +getPostById(req, res)
        +updatePost(req, res)
        +deletePost(req, res)
        +uploadPostImages(req, res)
        +deletePostImage(req, res)
    }

    class AuthController {
        +signup(req, res)
        +login(req, res)
    }

    class DonationController {
        +createDonation(req, res)
        +webhook(req, res)
    }

    class CommentController {
        +createComment(req, res)
        +getCommentsForPost(req, res)
        +getAllComments(req, res)
        +getCommentById(req, res)
        +updateComment(req, res)
        +deleteComment(req, res)
    }

    %% Controller -> Service Dependencies
    UserController ..> UserService : uses
    UserController ..> ImageKitService : uses
    PostController ..> PostService : uses
    PostController ..> ImageKitService : uses
    AuthController ..> AuthService : uses
    AuthController ..> UserService : uses
    DonationController ..> DonationService : uses
    CommentController ..> CommentService : uses

```

## Module Overview

### Auth Module

- **Controller**: `AuthController`
  - Handles signup and login logic.
- **Service**: `AuthService`
  - Encapsulates business logic for user registration.
- **Routes**: `/auth/signup`, `/auth/login`

### User Module

- **Controller**: `UserController`
  - Handles HTTP requests for user management (CRUD).
  - Handles profile picture upload (`uploadProfilePicture`) and removal (`deleteProfilePicture`).
- **Service**: `UserService`
  - Contains business logic and interacts with the `User` model.
  - `updateProfilePicture(userId, url, fileId)` and `removeProfilePicture(userId)` for image URLs.
- **Model**: `User`
  - Mongoose schema defining the user data structure (includes optional `profilePicture`, `profilePictureFileId`).

### Post Module

- **Controller**: `PostController`
  - Handles HTTP requests for posts (CRUD).
  - Handles post image upload (`uploadPostImages`) and single image delete (`deletePostImage`).
- **Service**: `PostService`
  - Contains business logic and interacts with the `Post` model.
  - `addImages(postId, images)` and `removePostImage(postId, imageId)` for post images.
- **Model**: `Post`
  - Mongoose schema defining the post data structure (includes `images` array of `{ url, fileId }`).

### Image Handling (Multer + ImageKit)

- **Service**: `ImageKitService` (`services/imageKit.service.ts`)
  - `uploadImage(file, folder, fileName)` – uploads file buffer to ImageKit, returns `{ url, fileId }`.
  - `deleteImage(fileId)` – deletes file from ImageKit by ID.
  - `getImageUrl(src, transformationString)` – builds optimized/transformed image URL.
- **Middleware**: Upload middleware (`middlewares/upload.middleware.ts`)
  - `uploadProfilePicture` – single file, field `profilePicture`, max 2MB, jpeg/png, memory storage.
  - `uploadPostImages` – multiple files, field `images`, max 5MB each, jpeg/png/webp, memory storage.
- **Storage**: ImageKit (env: `IMAGEKIT_PRIVATE_KEY`, `IMAGEKIT_URL_ENDPOINT`). Optional Sharp compression in controllers before upload.

### Donation Module

- **Controller**: `DonationController`
  - Handles payment session creation via `createDonation`.
  - Processes webhooks via `webhook`.
- **Service**: `DonationService`
  - Provides `getKashierApiClient` singleton for payment integration.
  - Handles payment session creation via `createPaymentSession`.
  - Creates donation records in the database via `createDonation`.
  - Verifies webhook signatures via `handleWebhook`.
  - Updates donation status based on webhook data via `updateDonationStatus`.
- **Model**: `Donation`
  - Mongoose schema defining the donation data structure (session, order, amount, status).
- **Routes**: `/api/donation`
  - `POST /` - Create donation (requires authentication and validation)
  - `POST /webhook` - Handle Kashier webhook (no authentication)
- **Schemas**: `donateSchema`
  - Validates donation amount (minimum 5, required)

### Comment Module

- **Controller**: `CommentController`
  - Handles CRUD operations for comments.
- **Service**: `CommentService`
  - Manages comment logic including ownership checks and nested replies.
- **Model**: `Comment`
  - Mongoose schema for comments with fields for content, likes, and parent/subs relationships.
- **Routes**: `/api/comments`
  - `POST /` - Create comment
  - `GET /` - Get all comments (filtered)
  - `GET /:id` - Get specific comment
  - `PATCH /:id` - Update comment
  - `DELETE /:id` - Delete comment
  - `GET /posts/:postId/comments` - Nested endpoint for post comments

---

## API Routes Flow Diagram

This sequence diagram shows how HTTP requests flow through the application layers for different endpoints.

### Example: Create Donation Flow

```mermaid
sequenceDiagram
    participant Client
    participant Router as Routes
    participant Auth as authenticate
    participant Valid as validateSchema
    participant Ctrl as DonationController
    participant Svc as DonationService
    participant Kashier as Kashier API
    participant DB as Database

    Client->>Router: POST /api/donation<br/>{amount: 100}
    Router->>Auth: Check JWT token
    Auth-->>Router: ✓ Authenticated
    Router->>Valid: Validate request body
    Valid-->>Router: ✓ Valid (amount >= 5)
    Router->>Ctrl: createDonation(req, res)
    Ctrl->>Svc: createPaymentSession(100)
    Svc->>Kashier: POST /payment/sessions
    Kashier-->>Svc: session data
    Svc->>DB: Save donation record
    DB-->>Svc: donation saved
    Svc-->>Ctrl: {sessionURL, donation}
    Ctrl-->>Client: 200 OK<br/>{sessionURL}
```

### Example: Webhook Flow

```mermaid
sequenceDiagram
    participant Kashier as Kashier Server
    participant Router as Routes
    participant Ctrl as DonationController
    participant Svc as DonationService
    participant DB as Database

    Kashier->>Router: POST /api/donation/webhook<br/>{data, event}<br/>x-kashier-signature: abc123
    Note over Router: No authentication<br/>(external call)
    Router->>Ctrl: webhook(req, res)
    Ctrl->>Svc: handleWebhook(data, signature)
    Svc->>Svc: Verify HMAC signature
    alt Signature Invalid
        Svc-->>Ctrl: false
        Ctrl-->>Kashier: 400 Bad Request<br/>Invalid signature
    else Signature Valid
        Svc-->>Ctrl: true
        Ctrl->>Svc: updateDonationStatus(body)
        Svc->>DB: Find & update donation
        DB-->>Svc: updated donation
        Svc-->>Ctrl: donation
        Ctrl-->>Kashier: 200 OK<br/>Webhook processed
    end
```

### Example: Profile Picture Upload Flow

```mermaid
sequenceDiagram
    participant Client
    participant Router as Routes
    participant Auth as authenticate
    participant Multer as uploadProfilePicture
    participant Ctrl as UserController
    participant Svc as UserService
    participant ImageKitSvc as ImageKitService
    participant ImageKit as ImageKit CDN
    participant DB as Database

    Client->>Router: POST /api/users/profile-picture<br/>multipart (profilePicture)
    Router->>Auth: Check JWT
    Auth-->>Router: ✓ Authenticated
    Router->>Multer: Validate file (2MB, jpeg/png)
    Multer-->>Router: ✓ req.file
    Router->>Ctrl: uploadProfilePicture(req, res)
    Ctrl->>Ctrl: Sharp compress (400px, quality 85)
    Ctrl->>ImageKitSvc: uploadImage(file, "profile-pictures")
    ImageKitSvc->>ImageKit: Upload file
    ImageKit-->>ImageKitSvc: { url, fileId }
    ImageKitSvc-->>Ctrl: { url, fileId }
    Ctrl->>Svc: updateProfilePicture(userId, url, fileId)
    Svc->>DB: Update user
    DB-->>Svc: updated user
    Svc-->>Ctrl: user
    Ctrl-->>Client: 200 OK<br/>{ profilePicture, fileId }
```

### All API Endpoints

| Method        | Endpoint                         | Auth        | Validation                        | Description            |
| ------------- | -------------------------------- | ----------- | --------------------------------- | ---------------------- |
| **Auth**      |
| POST          | `/api/auth/signup`               | ❌          | ✅ signupSchema                   | Register new user      |
| POST          | `/api/auth/login`                | ❌          | ✅ loginSchema                    | Login user             |
| **Users**     |
| GET           | `/api/users`                     | ✅ (admin)  | ❌                                | Get all users          |
| GET           | `/api/users/:id`                 | ✅          | ✅ getUserSchema                  | Get user by ID         |
| PATCH         | `/api/users/:id`                 | ✅          | ✅ updateUserSchema               | Update user            |
| DELETE        | `/api/users/:id`                 | ✅          | ✅ getUserSchema                  | Delete user            |
| POST          | `/api/users/profile-picture`     | ✅          | multer (profilePicture)           | Upload profile picture |
| DELETE        | `/api/users/profile-picture`     | ✅          | ❌                                | Delete profile picture |
| **Posts**     |
| POST          | `/api/posts`                     | ✅          | ✅ createPostSchema               | Create post            |
| GET           | `/api/posts`                     | ✅          | ❌                                | Get all posts          |
| GET           | `/api/posts/:id`                 | ✅          | ✅ getPostSchema                  | Get post by ID         |
| PATCH         | `/api/posts/:id`                 | ✅          | ✅ updatePostSchema               | Update post            |
| DELETE        | `/api/posts/:id`                 | ✅          | ✅ getPostSchema                  | Delete post            |
| POST          | `/api/posts/:id/images`          | ✅ (author) | ✅ getPostSchema, multer (images) | Upload images to post  |
| DELETE        | `/api/posts/:id/images/:imageId` | ✅ (author) | ✅ deletePostImageSchema          | Delete post image      |
| **Donations** |
| POST          | `/api/donation`                  | ✅          | ✅ donateSchema                   | Create donation        |
| POST          | `/api/donation/webhook`          | ❌          | ❌                                | Kashier webhook        |
| **Comments**  |
| POST          | `/api/comments`                  | ✅          | ✅ createCommentSchema            | Create comment         |
| GET           | `/api/comments`                  | ✅          | ✅ getCommentsSchema              | Get comments           |
| GET           | `/api/comments/:id`              | ✅          | ✅ getCommentSchema               | Get comment by ID      |
| PATCH         | `/api/comments/:id`              | ✅          | ✅ updateCommentSchema            | Update comment         |
| DELETE        | `/api/comments/:id`              | ✅          | ✅ deleteCommentSchema            | Delete comment         |
