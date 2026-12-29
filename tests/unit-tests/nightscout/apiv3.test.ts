import "jest";
import axios from "axios";
import MockAdapter from "axios-mock-adapter";
import {Client} from "../../../src/nightscout/apiv3";

const mock = new MockAdapter(axios);
const lastEntryUrl = "http://localhost:1337/api/v3/entries?limit=1&sort$desc=date";

describe("Nightscout API v3", () =>
{
    const client = new Client({
        nightscoutApiToken: "token",
        nightscoutBaseUrl: "http://localhost:1337",
        nightscoutDevice: "device",
        nightscoutApp: "app",
    });

    beforeEach(() =>
    {
        mock.reset();
        mock.onGet("http://localhost:1337/api/v2/authorization/request/token").reply(200, {token: "jwt"});
    });

    it("Returns the last entry", async () =>
    {
        mock.onGet(lastEntryUrl).reply(200, {status: 200, result: [{date: 1672418561000, sgv: 115}]});
        expect(await client.lastEntry()).toEqual({date: 1672418561000, sgv: 115});
    });

    it("Returns null if Nightscout has no entries yet", async () =>
    {
        mock.onGet(lastEntryUrl).reply(200, {status: 200, result: []});
        expect(await client.lastEntry()).toBeNull();
    });

    it("Fails if the response has no result", async () =>
    {
        mock.onGet(lastEntryUrl).reply(200, {status: 200});
        await expect(client.lastEntry()).rejects.toThrow("Last entry not found");
    });
});
