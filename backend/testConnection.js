const { MongoClient, ServerApiVersion } = require("mongodb");

const uri =
  "mongodb+srv://musaddiq:Ansari9969@expenseapp.be3unqm.mongodb.net/?retryWrites=true&w=majority&appName=ExpenseApp";

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    await client.connect();
    await client.db("admin").command({ ping: 1 });
    console.log("✅ Connected successfully!");
  } catch (err) {
    console.error(err);
  } finally {
    await client.close();
  }
}

run();