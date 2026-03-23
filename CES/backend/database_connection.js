// Archivo: database_connection.js
// Ejecutar con: node database_connection.js

const mysql = require('mysql2');

// Configuración de la conexión según tus credenciales
const connection = mysql.createConnection({
  host: 'localhost',
  port: 3307,          // Puerto solicitado
  user: 'root',        // Usuario solicitado
  password: 'root',    // Contraseña solicitada
  database: 'banco_nacion_db' // Nombre de la DB creada con el script SQL
});

// Establecer conexión
connection.connect((err) => {
  if (err) {
    console.error('Error conectando a MySQL:', err.stack);
    return;
  }
  console.log('Conexión exitosa a la Base de Datos como ID ' + connection.threadId);
});

// Ejemplo: Consultar usuarios
/*
connection.query('SELECT * FROM users', (error, results, fields) => {
  if (error) throw error;
  console.log('Usuarios encontrados:', results);
});
*/

// Exportar conexión para usar en otros archivos del backend
module.exports = connection;