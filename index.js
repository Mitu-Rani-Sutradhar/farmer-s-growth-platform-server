const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const app = express();
const port = process.env.PORT || 3000;
console.log(process.env);

// middleware
app.use(cors());
app.use(express.json())

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.9vhoz1t.mongodb.net/?appName=Cluster0`;


const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

app.get('/', (req, res) => {
  res.send('farmer growth platform is running')
})


async function run() {
  try {
    await client.connect();

    const db = client.db('krishi_db');
    const cropsCollection = db.collection('crops');
    const interestsCollection = db.collection('Interests');
    const usersCollection = db.collection('users');

    // USERS APIs
    app.post('/users', async (req, res) => {
      const newUser = req.body;
      const email = req.body.email;
      const query = { email: email }
      const existingUser = await usersCollection.findOne(query);

      if (existingUser) {
        res.send({ message: 'user already exits. do not need to insert again' })
      }
      else {
        const result = await usersCollection.insertOne(newUser);
        res.send(result);
      }
    })


    app.get("/crops", async (req, res) => {
      const result = await cropsCollection.find().toArray()
      res.send(result);
    });

    app.get('/latest-crops', async (req, res) => {
      const cursor = cropsCollection.find().sort({ created_at: -1 }).limit(6);
      const result = await cursor.toArray();
      res.send(result);
    });

    app.get('/crops/:id', async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) }
      const result = await cropsCollection.findOne(query);
      res.send(result);
    });


    app.post('/crops', async (req, res) => {
      const newCrop = req.body;
      console.log(newCrop);
      const result = await cropsCollection.insertOne(newCrop);
      res.send(result);
    })


    app.get('/getCropsByEmail', async (req, res) => {
      const email = req.query.email;
      const query = {};
      if (email) {
        query['interests.userEmail'] = email;
      }
      console.log(query);
      const cursor = cropsCollection.find(query);
      const result = await cursor.toArray();
      res.send(result);
    });

    
    app.get('/getMyCrops', async (req, res) => {
      const email = req.query.email;
      const query = {};
      if (email) {
        query['owner.ownerEmail'] = email;
      }
      console.log(query);
      const cursor = cropsCollection.find(query);
      const result = await cursor.toArray();
      res.send(result);
    });






    app.get('/interests', async (req, res) => {
      const email = req.query.email;
      const query = {};
      if (email) {
        query.buyer_email = email;
      }

      const cursor = interestsCollection.find(query);
      const result = await cursor.toArray();
      res.send(result);
    })


    app.get('/crops/interests/:cropId', async (req, res) => {
      const cropId = req.params.cropId;
      const query = { cropId: cropId }
      const cursor = interestsCollection.find(query).sort({ crop_price: -1 })
      const result = await cursor.toArray();
      res.send(result);
    })


    app.get('/getByEmail', async (req, res) => {
      const email = req.query.email;
      const query = {};
      if (email) {
        query['interests.userEmail'] = email
      }
      console.log(query);
      const cursor = interestsCollection.find(query);
      const result = await cursor.toArray();
      res.send(result);
    });

    app.post('/interests', async (req, res) => {
      const newInterest = req.body;
      console.log(newInterest);
      const result = await interestsCollection.insertOne(newInterest);
      res.send(result);
    })






    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  }
  finally {
    // await client.close();
  }
}
run().catch(console.dir)


app.listen(port, () => {
  console.log(`farmer growth platform is running on port ${port}`)
})

