import express from 'express';

const app = express();
const port = 3000;

app.get('/', (req, res) => {
  res.send('Hello World!');
});
app.get('/about',(req,res)=>{
    res.send('Welcome to about page')
})
app.get('/students',(req,res)=>{
    res.send('Welcome to Student page')
})
app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});