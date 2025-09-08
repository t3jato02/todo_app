import express from 'express';
import cors from 'cors';
import todoRouter from './routers/todoRouter.js';
 // HUOM: ei enää openDb / uutta Poolia

const port = process.env.PORT

const app = express()
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({extended: false}))
app.use('use',todoRouter) // reitit

app.listen(port, () => {
  console.log(`🚀 API listening at http://localhost:${port}`);
});
