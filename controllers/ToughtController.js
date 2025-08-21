const Tought = require('../models/Tought')
const User = require('../models/User')

//Operador 'like' para buscar por parametros semelhantes
const { Op, or } = require('sequelize')

module.exports = class ToughtController {
    static async showToughts(req,res) {

        let search = ''

        //Verificar se o usuário buscou algo
        if(req.query.search){
            search = req.query.search
        }

        let order = 'DESC'

        if(req.query.order === 'old'){
            order = 'ASC'
        } else{
            order = 'DESC'
        }
        
        const toughtsData = await Tought.findAll({
            include: User,
            where: {
                //Utilizando o operador like para pegar todos os pensamentos que tenham a palavra que o usuário pesquisou.
                title: {[Op.like]: `%${search}%`}
            }
            ,order: [['createdAt', order]]
        })

        const toughts = toughtsData.map((result) => result.get({plain: true}))

        let toughtsQti = toughts.length

        if(toughtsQti === 0){
            toughtsQti = false
        }

        res.render('toughts/home', { toughts, search, toughtsQti })


    }

    static async dashboard(req,res) {

        const userId = req.session.userid

        //Check if user exists
        const user = await User.findOne({where: {id: userId}, include: Tought, plain: true})

        if(!user){
            res.redirect('/login')
        }

        //Pegando apenas o que tem dentro do dataValues para utilizar no handlebars
        const toughts = user.Toughts.map((result) => result.dataValues)
    
        //Variavel passada sempre como false, como se sempre tivesse tarefas.
        let emptyToughts = false

        if(toughts.length === 0){
            emptyToughts = true
        }

        res.render('toughts/dashboard', { toughts, emptyToughts })
    }

    static createToughts(req,res){
        res.render('toughts/create')
    }

    static async createToughtsSave(req,res){

        const tought = {
            title: req.body.title,
            UserId: req.session.userid
        }

        try {
              await Tought.create(tought)

              req.flash('message', 'Pensamento criado com sucesso!')

              req.session.save(() => {
                  res.redirect('/toughts/dashboard')
               })
        } catch (error) {
            console.log(error)
        }


    }

    static async removeToughts(req,res){

        //Id da tarefa pelo body
        const id = req.body.id
        //Id do usuário pela sessao
        const UserId = req.session.userid

       try {
        //Destruir o pensamento pelo id do body e o id do usuário
         await Tought.destroy({where: {id: id, UserId: UserId}})

         req.flash('message', 'Pensamento removido com sucesso!!')

         req.session.save(() => {
            res.redirect('/toughts/dashboard')
          })

       } catch (error) {
        console.log(error)
       }

    }

    static async updateToughts(req,res){
        const id = req.params.id

        const tought = await Tought.findOne({where: {id: id}, raw: true})

        res.render('toughts/edit', { tought })


    }

    static async updateToughtsSave(req,res){

        const id = req.body.id
        
        const tought = {
            title: req.body.title
        }

        try {
         await Tought.update(tought, {where: {id: id}})

         req.flash('message', 'Pensamento atualizado com sucesso!!')

         req.session.save(() => {
            res.redirect('/toughts/dashboard')
          })
        } catch (error) {
            console.log(error)
        }

    }
}