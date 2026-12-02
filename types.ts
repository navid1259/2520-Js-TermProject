export type TUser = {
    id: number;
    uname: string;
    password: string;
};

export type TPost = {
    id: number;
    title: string;
    link: string;
    description: string;
    creator:number;
    subgroup: string;
    timestamp: number;
};

export type TComment = {
    id: number;
    post_id: number;
    creator: number;
    description: string;
    timestamp: number;
};

export type TVote = {
    user_id: number;
    post_id: number;
    value: 1 | -1;
};

export type TPublicUser = Omit<TUser, "password">;

export type TDecoratedComment = Omit<TComment, "creator"> &{
    creator: TPublicUser;

};

export type TDecoratedPost = Omit<TPost, "creator"> &{
    creator: TPublicUser;
    votes: TVote[];
    comments: TDecoratedComment[];
}

export type TPostChanges = Partial<Pick<TPost, "title" | "link" | "description" | "subgroup">>;