type PersonalSignupHandlerOptions = {
    createUser: (user: { tenantId: undefined; username: string; email: string; password: string; name: string; role: "ADMIN"; domainId: undefined }) => Promise<unknown>;
    personalUsernameFromEmail: (email: string) => string;
    sessionCookieOptions: Record<string, unknown>;
};

export function createPersonalSignupHandler({ createUser, personalUsernameFromEmail, sessionCookieOptions }: PersonalSignupHandlerOptions) {
    return async (req: any, res: any) => {
        await createUser({
            tenantId: undefined,
            username: personalUsernameFromEmail(req.body.email),
            email: req.body.email,
            password: req.body.password,
            name: req.body.name,
            role: "ADMIN",
            domainId: undefined,
        });
        res.clearCookie("sessionId", sessionCookieOptions);
        res.json({ success: true });
    };
}
