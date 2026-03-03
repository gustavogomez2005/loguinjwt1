const express = require('express');
const ruta = express.Router();
const {promisify} = require('util');

// variables de entorno
//const dot = require('dotenv');
//dot.config({path:'./src/env/.env'});


// CONEXION A LA BDD
const bdd = require('../config/mysql.js');

// encripta la clave
const bjs = require('bcryptjs');

// autenticacion jwt
const jwt = require('jsonwebtoken');




const estaAutenticado = async(pet, resp, next)=>{
    if (pet.cookies.jwt) {
        try {
            const decodificada = await promisify(jwt.verify)(pet.cookies.jwt, process.env.JWT_SECRETO);
            bdd.query('select * from usuarios where idusuario = ?',[decodificada.id],(error, result)=>{
                if (!result) {
                    return next();
                }
                pet.user = result[0];
                return next();
            });

        } catch (error) {
            console.log(error);
            return next;
        }
    }
    else{
        resp.redirect('/loguin')
    }
}

const logout = (pet, resp)=>{
    resp.clearCookie('jwt');
    return resp.redirect('/')
}

ruta.get('/', estaAutenticado, (pet, resp)=>{
    resp.render('index');
});
//pet.user
ruta.get('/registro', (pet, resp)=>{
    resp.render('registro');
});
ruta.post('/registrarse', async(pet, resp)=>{
    let usu, apenom, mail, pass, pasencriptada;
    apenom = pet.body.htmlnom;
    usu = pet.body.htmlusu;
    mail = pet.body.htmlmail;
    pass = pet.body.htmlpassword;
    pasencriptada = await bjs.hash(pass, 8);

    let alta = "INSERT INTO usuarios (usuario,apenom,correo,clave) VALUES ('"+ usu +"','"+ apenom +"','"+ mail +"','"+ pasencriptada +"');"; 
    bdd.query(alta, (error)=>{
        if (error) {
            console.log(`Error, no se pudo agregar el nuevo usuario\n${error}`);
            return;
        } else {
            console.log(`Felicitaciones !! Usuario ingresado correctamente`);
            resp.render('index')            
        }
    });
    

});

ruta.post('/loguin', (pet, resp)=>{
    try {
        let usu, pass;
        usu = pet.body.htmlusu;
        pass = pet.body.htmlpass;

        if (!usu || !pass) {
            console.log(`Error !!, debe ingresar usuario y clave`.bgRed);
        }
        else{
            let buscausu = "select idusuarios, usuario, clave from usuarios where usuario = '"+ usu +"';";
            bdd.query(buscausu, async(error, result)=>{
                if (result.length == 0 || !(await bjs.compare(pass, result[0].clave))) {
                    console.log(`usuario inexistente o clave incorrecta ${pass}`);
                } else {
                    // inicio de sesion OK
                    console.log(`Bienvenido usuario ${usu}`);        
                    const id = result[0].idusuarios;
                    const token = jwt.sign({id:id}, process.env.JWT_SECRETO, {
                        expiresIn: process.env.JWT_TIEMPO_EXPIRA 
                    })
                    console.log(`token ${token} generado para el usuario ${usu}`);

                    const cookieOptions = {
                        expires: new Date(Date.now()+process.env.JWT_COOKIE_EXPIRA * 24 * 60 * 60 * 1000),
                        httpOnly: true
                    }
                    resp.cookie('jwt',token, cookieOptions);
                    resp.render('entro')                    

                }


            })

            
        }
    } catch (error) {
        console.log(`no puede tomar los datos \n${error}`);
    }
});

ruta.get('/logout', logout);

module.exports = ruta;
