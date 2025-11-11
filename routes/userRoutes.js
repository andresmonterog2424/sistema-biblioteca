const express = require('express');
const router = express.Router();
const { 
  getUsers, 
  getUserById, 
  updateUser, 
  deleteUser 
} = require('../controllers/userController');

const { protect, checkRole } = require('../middleware/authMiddleware');

// Rol requerido para la gestión de usuarios
const ADMIN = 'Administrador';

// Rutas para Listar
router.route('/')
  // GET /api/users: Obtener la lista de todos los usuarios
  // 1. protect: Verifica token
  // 2. checkRole: Verifica que sea Administrador
  .get(protect, checkRole([ADMIN]), getUsers); 

// Rutas por ID
router.route('/:id')
  // GET /api/users/:id: Obtener detalles de un usuario
  .get(protect, checkRole([ADMIN]), getUserById) 
  
  // PUT /api/users/:id: Actualizar nombre, email y rol
  .put(protect, checkRole([ADMIN]), updateUser)
  
  // DELETE /api/users/:id: Eliminar un usuario
  .delete(protect, checkRole([ADMIN]), deleteUser);

module.exports = router;