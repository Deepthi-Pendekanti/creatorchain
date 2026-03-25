const crypto = require("crypto");

exports.generateSHA256 = (buffer) => {
  return crypto.createHash("sha256").update(buffer).digest("hex");
};