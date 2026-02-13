require("dotenv").config();   // load env first
console.log("NR KEY:", process.env.NEW_RELIC_LICENSE_KEY);

require("newrelic");          // then load New Relic

const app = require("./app");

const PORT = process.env.PORT || 8000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});