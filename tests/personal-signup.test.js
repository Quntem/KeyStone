import assert from "node:assert/strict";
import test from "node:test";
import { createPersonalSignupHandler } from "../server/personal-signup.ts";

test("personal signup creates the user without creating an authenticated session", async () => {
    const createdUsers = [];
    const response = {
        jsonBody: undefined,
        cookieCalled: false,
        json(body) {
            this.jsonBody = body;
        },
        cookie() {
            this.cookieCalled = true;
        },
    };
    const handler = createPersonalSignupHandler({
        createUser: async (user) => createdUsers.push(user),
        personalUsernameFromEmail: (email) => `personal-${email}`,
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
});
