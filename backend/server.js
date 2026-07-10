const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const colors = require('colors');
const connectDb = require('./config/connectDb');
const dns = require("dns");

dns.setServers(["8.8.8.8"]);

dotenv.config();

connectDb();

const app = express();

app.use(morgan('dev'));
app.use(express.json());
app.use(cors());

app.use('/api/v1/users', require('./routes/userRoute'));

app.use('/api/v1/transections', require('./routes/transectionRoutes'));

app.use("/api/v1/smart-finance", require("./routes/smartFinanceRoute"));

app.use(
  "/api/v1/goals",
  require("./routes/goalRoute")
);

const PORT = process.env.PORT || 8080;

app.get("/", (req, res) => {
  res.send("Backend is working");
});




const server = app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
  console.log("Backend ready for local network and mobile access");
});

server.on("error", (err) => {
  console.log("SERVER ERROR:", err);
});



