import "jest";
import {login} from "../../../src";
import axios from "axios";
import MockAdapter from "axios-mock-adapter";
import {default as loginSuccessResponse} from "../../data/login.json";
import {default as touStepResponse} from "../../data/login-step-tou.json";
import {default as ppStepResponse} from "../../data/login-step-pp.json";
import {default as verifyEmailStepResponse} from "../../data/login-step-verify-email.json";
import {AuthTicket} from "../../../src/interfaces/librelink/common";

const LOGIN_URL = "https://api-eu.libreview.io/llu/auth/login";
const CONTINUE_TOU_URL = "https://api-eu.libreview.io/auth/continue/tou";
const CONTINUE_PP_URL = "https://api-eu.libreview.io/auth/continue/pp";

const mock = new MockAdapter(axios);

function continueRequests(): string[]
{
    return mock.history.post
        .map((request) => request.url ?? "")
        .filter((url) => url.includes("/auth/continue/"));
}

describe("LibreLink Up login steps (terms of use / privacy policy)", () =>
{
    const env = process.env;

    beforeEach(() =>
    {
        mock.reset();
        mock.resetHistory();
        process.env = {...env};
    });

    afterEach(() =>
    {
        process.env = env;
    });

    it("Does not accept the terms of use by default", async () =>
    {
        mock.onPost(LOGIN_URL).reply(200, touStepResponse);
        mock.onPost(CONTINUE_TOU_URL).reply(200, {status: 0});

        const authTicket: AuthTicket | null = await login();

        expect(authTicket).toBeNull();
        expect(continueRequests()).toEqual([]);
    });

    it("Accepts the terms of use with LINK_UP_ACCEPT_TERMS=true", async () =>
    {
        process.env.LINK_UP_ACCEPT_TERMS = "true";
        mock.onPost(LOGIN_URL).replyOnce(200, touStepResponse);
        mock.onPost(CONTINUE_TOU_URL).replyOnce(200, {status: 0});
        mock.onPost(LOGIN_URL).replyOnce(200, loginSuccessResponse);

        const authTicket: AuthTicket | null = await login();

        expect(authTicket?.expires).toBe(1687970889);
        expect(continueRequests()).toEqual([CONTINUE_TOU_URL]);
        const accept = mock.history.post.find((request) => request.url === CONTINUE_TOU_URL);
        expect(accept?.headers?.Authorization).toBe("Bearer step-token-tou");
    });

    it("Accepts the terms of use followed by the privacy policy", async () =>
    {
        process.env.LINK_UP_ACCEPT_TERMS = "true";
        mock.onPost(LOGIN_URL).replyOnce(200, touStepResponse);
        mock.onPost(CONTINUE_TOU_URL).replyOnce(200, {status: 0});
        mock.onPost(LOGIN_URL).replyOnce(200, ppStepResponse);
        mock.onPost(CONTINUE_PP_URL).replyOnce(200, {status: 0});
        mock.onPost(LOGIN_URL).replyOnce(200, loginSuccessResponse);

        const authTicket: AuthTicket | null = await login();

        expect(authTicket).not.toBeNull();
        expect(continueRequests()).toEqual([CONTINUE_TOU_URL, CONTINUE_PP_URL]);
    });

    it("Never skips email verification", async () =>
    {
        process.env.LINK_UP_ACCEPT_TERMS = "true";
        mock.onPost(LOGIN_URL).reply(200, verifyEmailStepResponse);

        const authTicket: AuthTicket | null = await login();

        expect(authTicket).toBeNull();
        expect(continueRequests()).toEqual([]);
    });

    it("Stops when accepting the step fails", async () =>
    {
        process.env.LINK_UP_ACCEPT_TERMS = "true";
        mock.onPost(LOGIN_URL).reply(200, touStepResponse);
        mock.onPost(CONTINUE_TOU_URL).reply(401, {status: 2});

        const authTicket: AuthTicket | null = await login();

        expect(authTicket).toBeNull();
        expect(continueRequests()).toEqual([CONTINUE_TOU_URL]);
    });

    it("Gives up if the step keeps coming back", async () =>
    {
        process.env.LINK_UP_ACCEPT_TERMS = "true";
        mock.onPost(LOGIN_URL).reply(200, touStepResponse);
        mock.onPost(CONTINUE_TOU_URL).reply(200, {status: 0});

        const authTicket: AuthTicket | null = await login();

        expect(authTicket).toBeNull();
        expect(continueRequests().length).toBe(4);
    });
});
