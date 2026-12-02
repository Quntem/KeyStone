import assert from "node:assert/strict";
import test from "node:test";
import { createPersonalSignupHandler } from "../server/personal-signup.ts";

test("personal signup clears an existing session without creating a new one", async () => {
    const createdUsers = [];
    const response = {
        jsonBody: undefined,
        cookieCalled: false,
        clearCookieCall: undefined,
        json(body) {
            this.jsonBody = body;
        },
        cookie() {
            this.cookieCalled = true;
        },
        clearCookie(...args) {
            this.clearCookieCall = args;
        },
    };
    const sessionCookieOptions = { sameSite: "none", secure: true };
    const handler = createPersonalSignupHandler({
        createUser: async (user) => createdUsers.push(user),
        personalUsernameFromEmail: (email) => `personal-${email}`,
        sessionCookieOptions,
    });

    await handler({ body: { email: "new@example.com", password: "password", name: "New User" } }, response);

    assert.deepEqual(createdUsers, [{
        tenantId: undefined,
        username: "personal-new@example.com",
        email: "new@example.com",
        password: "password",
        name: "New User",
        role: "ADMIN",
        domainId: undefined,
    }]);
    assert.deepEqual(response.jsonBody, { success: true });
    assert.equal(response.cookieCalled, false);
    assert.deepEqual(response.clearCookieCall, ["sessionId", sessionCookieOptions]);
});
