export type User = {
  id: string;
  name: string;
  handle: string;
  avatarUrl: string;
  bio: string;
  following: string[];
};

export type Post = {
  id: string;
  userId: string;
  text: string;
  imageUrl?: string;
  imageHint?: string;
  createdAt: string;
};

export type Comment = {
  id: string;
  postId: string;
  userId: string;
  text: string;
  createdAt: string;
};

export type Like = {
  postId: string;
  userId: string;
};
