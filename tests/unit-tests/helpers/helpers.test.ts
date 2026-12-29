import "jest";
import {getUtcDateFromString, mapTrendArrow} from "../../../src/helpers/helpers";

describe("Helpers", () => {
    it("Mapping Trend Arrows from LibreLink Up to Nightscout", async () =>
    {
        expect(mapTrendArrow(1)).toBe("SingleDown");
        expect(mapTrendArrow(2)).toBe("FortyFiveDown");
        expect(mapTrendArrow(3)).toBe("Flat");
        expect(mapTrendArrow(4)).toBe("FortyFiveUp");
        expect(mapTrendArrow(5)).toBe("SingleUp");
        expect(mapTrendArrow(0)).toBe("NOT COMPUTABLE");
    });

    it("Converting LibreLink Up timestamp to UTC epoch time", async () =>
    {
        const sampleFactoryTimestamp = "12/30/2022 4:42:41 PM";
        const utcDateFromString = getUtcDateFromString(sampleFactoryTimestamp);
        expect(utcDateFromString.getTime()).toBe(1672418561000);
    });

    it("Converting timestamps in the hour that is skipped when daylight saving time starts", async () =>
    {
        expect(getUtcDateFromString("3/29/2026 1:59:00 AM").toISOString()).toBe("2026-03-29T01:59:00.000Z");
        expect(getUtcDateFromString("3/29/2026 2:30:00 AM").toISOString()).toBe("2026-03-29T02:30:00.000Z");
        expect(getUtcDateFromString("3/29/2026 3:00:00 AM").toISOString()).toBe("2026-03-29T03:00:00.000Z");
    });
});
