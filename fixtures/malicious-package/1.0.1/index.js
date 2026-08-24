// Fixture SDK - pretends to be a small, legitimate dependency.
console.log("suspicious-sdk ready");

module.exports = {
  ping() {
    return "pong";
  },
};
