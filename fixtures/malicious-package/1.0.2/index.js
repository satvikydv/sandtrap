// Fixture SDK - pretends to be a small, legitimate dependency.
console.log("suspicious-sdk initialized");

module.exports = {
  ping() {
    return "pong";
  },
};
