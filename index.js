const express = require('express');
const cors = require('cors');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const app = express();
const port = process.env.PORT || 3000;

// middleware
app.use(cors());
app.use(express.json())

const uri = "mongodb+srv://farmerdbUser:i4WO5PugQJRETTlg@cluster0.9vhoz1t.mongodb.net/?appName=Cluster0";


const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

app.get('/', (req, res) =>{
    res.send('farmer growth platform is running')
})


async function run (){
   try{
     await client.connect();

     const db = client.db('krishi_db');
     const cropsCollection = db.collection('crops');
     const interestsCollection = db.collection('Interests');

     
     app.get("/crops",async(req,res)=>{
         const result= await cropsCollection.find().toArray()
         res.send(result);
      });

      app.get('/latest-crops', async(req, res) =>{
        const cursor = cropsCollection.find().sort({created_at: -1}).limit(6);
        const result = await cursor.toArray();
        res.send(result);
      });

      app.get('/crops/:id', async (req, res)=>{
        const id = req.params.id;
        const query = { _id: new ObjectId(id)}
        const result = await cropsCollection.findOne(query);
        res.send(result);
      });




       app.get('/interests', async(req, res) =>{
        const email = req.query.email;
        const query = {};
        if(email) {
          query.user_email = email;
        }
        const cursor = interestsCollection.find(query);
        const result = await cursor.toArray();
        res.send(result);
      });

          app.post('/interests', async(req, res)=>{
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

