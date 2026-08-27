const app = require("./app");
const { port } = require("./config");

app.listen(port, () => {
  console.log(`PDF Report Generator listening on http://localhost:${port}`);
});
