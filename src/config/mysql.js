const mysql = require('mysql2');

let pepa = mysql.createConnection({
    host: process.env.DB_HOST,
    database: process.env.DB_NOMBRE,
    user: process.env.DB_USUARIO,
    password:process.env.DB_PASS
});

pepa.connect((error)=>{
    if (error) {
        console.log('NO SE PUDO CONECTAR A LA BDD POPOTITO'.bgRed)
        throw error;
    }
    console.log('CONEXION EXITOSA A LA BASE DE DATOS POPOTITO !!'.yellow)
})

module.exports = pepa;