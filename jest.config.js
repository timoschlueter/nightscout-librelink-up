// Run the tests in a time zone with daylight saving time
process.env.TZ = "Europe/Berlin";

module.exports = {
    preset: "ts-jest",
    testEnvironment: "node",
    setupFilesAfterEnv: ["./tests/setup.js"]
};
