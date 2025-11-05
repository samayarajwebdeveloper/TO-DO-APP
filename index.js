
const express = require("express");
const {MongoClient,ObjectId} = require('mongodb');

const app = express();

app.use(express.static('public'))
let port = process.env.PORT
if(port==null || port==""){
  port = "3000"
}

let db = null
const uri = 'mongodb+srv://yourid:yourpassword@cluster0.s4g7fdo.mongodb.net/practice?appName=Cluster0'
const dbname = 'practice'
async function connectDB(){
    try{
        const client = await MongoClient.connect(uri,{useNewUrlParser:true, useUnifiedTopology:true})
        console.log("mongodb connected!...")
        db = client.db(dbname)
        app.listen(port,()=>console.log("server connected!...."))
    }catch(err){
        console.error(err)
    }
}
connectDB()

app.use(express.json())
app.use(express.urlencoded({ extended: true }));

//basic security purpose
function passprotect(req, res, next){
  res.set("WWW-Authenticate",'Basic realm ="appsimple"')
  if(req.headers.authorization=='Basic aWQ6MTIz'){
    next()
  }
  else{
    res.status(401).send("Please Enter valid id and password")
  }
}
app.use(passprotect)

app.get("/", async(req, res) => {
  
  try{
    const lists =await db.collection('lists').find().toArray()
    // console.log(lists)

  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>To do - App</title>
      <link rel="stylesheet" href="https://stackpath.bootstrapcdn.com/bootstrap/4.2.1/css/bootstrap.min.css" integrity="sha384-GJzZqFGwb1QTTN6wy59ffF1BuGJpLSa9DkKMp0DgiMDm4iYMj70gZWKYbI706tWS" crossorigin="anonymous">
    </head>
    <body>
      <div class="container">
        <h1 class="display-6 text-center py-1">To do App</h1>

        <div class="jumbotron p-3 shadow-sm">
          <form action = "create-item" method = "POST">
            <div class="d-flex align-items-center">
              <input name = "item" autofocus autocomplete="off" class="form-control mr-3" type="text" style="flex: 1;">
              <button class="btn btn-primary">Add New Item</button>
            </div>
          </form>
        </div>
        <ul class="list-group pb-5">
        ${lists.map((item)=>{
            return `<li class="list-group-item list-group-item-action d-flex align-items-center justify-content-between">
            <span class="item-text">${item.text}</span>
            <div>
              <button data-id = ${item._id} class="edit-me btn btn-secondary btn-sm mr-1">Edit</button>
              <button data-id = ${item._id} class="delete-me btn btn-danger btn-sm">Delete</button>
            </div>
            </li>`
        }).join('')
        }
        
        </ul>

      </div>

      <script src="https://unpkg.com/axios@1.6.7/dist/axios.min.js"></script>
      <script src="/browser.js"></script>
    </body>
    </html>
    `)
  }catch(err){
    console.error(err)
    res.status(500).send('error in reading data!...')
  }
})


app.post('/create-item',async(req,res)=>{
    try{
        await db.collection('lists').insertOne({text:req.body.item})
        res.redirect('/')
    }catch(err){
        console.error(err)
        res.status(500).send('error in adding data')
    }
})

app.post('/update-item',async(req,res)=>{
  try{
    await db.collection('lists').findOneAndUpdate({_id:new ObjectId(req.body.id)},{$set:{text:req.body.text}})
    res.send('your data is updated..')
  }
  catch(err){
    console.error(err)
    res.status(500).send('error, try again....')
  }
})
// const mongo = require("mongodb");
// const dbClient = mongo.MongoClient;
// const ObjectId = mongo.ObjectId;
app.post('/delete-item',async(req,res)=>{
  try{
    await db.collection('lists').deleteOne({_id:new ObjectId(req.body.id)})
    res.send("your data is deleted...")
  }
  catch(err){
    console.error(err)
    res.status(500).send('error, try again')
  } 
})