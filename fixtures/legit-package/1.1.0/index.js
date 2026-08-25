// Fixture SDK - pretends to be a small, legitimate dependency.
console.log("update-ping-sdk ready");

module.exports = {
  getVersion() {
    return "1.1.0";
  },
};
