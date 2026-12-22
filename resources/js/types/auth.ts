export type User = {
    iduser: number;
    username: string;
    idrole: number | null;
    name: string;
    avatar?: string;
    [key: string]: unknown;
};

export type Auth = {
    user: User;
};
