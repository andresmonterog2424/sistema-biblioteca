const express = require('express');
const router = express.Router();
const { 
  createLoan, 
  getLoans, 
  returnLoan 
} = require('../controllers/loanController');

const { protect, checkRole } = require('../middleware/authMiddleware');

// Rol requerido para las operaciones de préstamo/devolución
const ADMIN = 'Administrador';
const STUDENT = 'Estudiante';

// Rutas para Crear y Listar
router.route('/')
  // GET /api/loans: Listar préstamos (Admin ve todos, Estudiante ve los suyos)
  .get(protect, getLoans) // Solo necesita estar logeado (protect)
  
  // POST /api/loans: Crear un préstamo (Solo Administrador)
  .post(protect, checkRole([ADMIN]), createLoan); 


// Ruta para Devolver
// PUT /api/loans/:id/return: Marcar un préstamo como devuelto (Solo Administrador)
router.put('/:id/return', protect, checkRole([ADMIN]), returnLoan);


module.exports = router;