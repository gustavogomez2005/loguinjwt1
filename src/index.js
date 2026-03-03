const express = require('express')
const path = require('path');
const color = require('colors');
const cookieParser = require('cookie-parser');

const app = express();

// setting
const puerto = 3000;
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));


// midleware

// tomar datos del formulario
app.use(express.urlencoded({extended:true}));

// archivos staticos
app.use(express.static(path.join(__dirname, 'public')));

// variables de entorno
const dot = require('dotenv');
dot.config({path:'./src/env/.env'});

// cookieParser
app.use(cookieParser());


// rutas
const rutalogueo = require('./rutas/rutaLoguin.js');
app.use(rutalogueo);

// variables de sesion
const session = require('express-session');

app.use(session({
    secret: 'secret',
    resave: true,
    saveUninitialized: true
}));


// para que no pueda retroceder en el navegador al hacer el loguin
app.use((pet,resp,next)=>{
    if (!pet.user) {
        resp.header('Cache-Control','private, no-cache, no-store, must-revalidate');
    }
    next();
})

// servidor
app.listen(puerto, ()=>{
//    console.clear();
    console.log(`iniciando en el puerto ${puerto}`.green)
});
