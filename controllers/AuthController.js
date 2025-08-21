const User = require('../models/User')

const bcrypt = require('bcryptjs')

module.exports = class AuthController{

    static login(req,res){
        res.render('auth/login')
    }

    static async loginPost(req,res){

        const { email, password } = req.body

        // find a user

            const user = await User.findOne({where: {email: email}})

            if(!user){
              req.flash('message', 'Usuário não encontrado!')
              res.render('auth/login')

              return
            }

        // check if password match

          const passwordMatch = bcrypt.compareSync(password, user.password)

          if(!passwordMatch){
              req.flash('message', 'Senha Incorreta!')
              res.render('auth/login')        
              
              return
          }

          // if account is correct, initialize session
          req.session.userid = user.id

          req.flash('message', 'Login realizado com sucesso!')

          req.session.save(() => { 
              res.redirect('/')
          }) 
    }

    static register(req,res){
        res.render('auth/register')
    }

    static async registerPost(req, res){

        const { name, email, password, confirmpassword } = req.body

        
        // password match validation
        if(password !=  confirmpassword){
            // message to front by the flash message, like the res.render
            req.flash('message', 'As senhas não conferem, tente novamente!')
            res.render('auth/register')

            return
        }

        // check if user exists, where if exists a email in there column, we show de message
        const checkIfUserExists = await User.findOne({where: {email: email}})

        if(checkIfUserExists){
            req.flash('message', 'Este email já esta em uso!')
            res.render('auth/register')

            return
        }   
        
        //if the user create a validy account, next step is save the password
        //Aqui vai ser adicionado, na hash (senha criptografada, + 10 elementos)
        const salt = bcrypt.genSaltSync(10)
        //Gerando o hash
        const hashedPassword = bcrypt.hashSync(password, salt)

        const user = {
            name,
            email,
            password: hashedPassword
        }
        try {
            const createdUser = await User.create(user)

            //Quando o usuário cadastrar, ja deixar ele logado
            req.session.userid = createdUser.id

            req.flash('message', 'Cadastro realizado com sucesso!')
            
            req.session.save(() => {
                res.redirect('/')
            })


        } catch (err) {
            console.log(err)
        }


    }  
    
    static logout(req,res) {
        req.session.destroy()
        res.redirect('/login')
    }

}