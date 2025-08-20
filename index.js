import express from 'express'
import cors from 'cors'
import sequelize from './config/database.js'
import Task from './Models/Task.js'

const app = express()
const port = 3333

app.use(cors({
    origin: '*',
    methods: ["GET", 'POST', 'PUT', 'DELETE'],
    credentials: true
}))
app.use(express.json())

try{
    await sequelize.authenticate()
    console.log("Conexão com o banco de dados estabelecida com sucesso");

    await sequelize.sync();
    console.log("Todos os modelos foram sincronizados com sucesso.")
} catch (error) {
    console.error("Não foi possivell conetar com o banco de dados: ", error)
}


app.post("/tasks", async(req, res) => {
    try {
        const {title, description, completed} = req.body;
        const newTasks = await Task.create({title, description, completed});
        res.status(201).json({mensagem: "tarefa criada com sucesso!", newTasks})
    } catch (error) {
        console.log(error)
        res.status(500).json({mensagem: "Internal server error"})
    }
});

app.get('/tasks', async(req, res) => {
    try {
    const tasks = Task.findAll();
    res.status(200).json(tasks)

    } catch (error) {
        console.log(error)
        res.status(500).json({mensagem: "Internal server error"})
    }
});
app.get('/tasks/:id', async(req, res) => {
    const {id} = req.params

    try {
        const findTask = await Task.findByPk(id);
        if(!findTask){
            res.status(404).json({mensagem: "ID não encontrado"})
            return
        }

        res.status(200).json(findTask)
    } catch (error) {
        console.log(error)
        res.status(500).json({mensagem: "Internal server error"})
    }
});

app.put('/tasks/:id', async(req, res) => {
    try {
        const {id} = req.params
        const {title, description, completed} = req.body
        const task = await Task.findByPk(id)

        if(task) {
            task.title = title;
            task.description = description;
            task.completed = completed;
            await task.save();
            
        res.status(200).json({task})
        }else{
            res.status(404).json({mensagem: "Tarefa não encontrada"})
        }


        
    } catch (error) {
        console.log(error)
        res.status(500).json({mensagem: "Internal server error"})
    }
})

app.delete('/tasks/:id', async(req, res) => {
    const {id} = req.body

    try {
        const findTask = await Task.findByPk(id);
        if(findTask){
            await findTask.destroy();
            res.status(204).send();
        }else{
            res.status(404).json({mensagem: "Tarefa não encontrada"})
        }
    } catch (error) {
        console.log(error)
        res.status(500).json({mensagem: "Internal error server"})
    }
})

app.listen(port, () => {
    console.log("Servidor iniciado na porta", port)
})