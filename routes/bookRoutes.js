const express = require('express');
const router = express.Router();
const { 
  createBook, 
  getBooks, 
  getBookById, 
  updateBook, 
  deleteBook 
} = require('../controllers/bookController');

const { protect, checkRole } = require('../middleware/authMiddleware');

// Rol requerido para las operaciones de administración
const ADMIN = 'Administrador';

// Rutas para Crear y Listar (GET)
router.route('/')
  // GET /api/books: Listar y buscar libros (Acceso: Público/Todos)
  .get(getBooks)
  
  // POST /api/books: Crear un libro (Acceso: Solo Administrador)
  // 1. protect: Verifica que haya un token JWT válido (usuario logeado)
  // 2. checkRole: Verifica que el usuario logeado tenga el rol de 'Administrador'
  .post(protect, checkRole([ADMIN]), createBook); 


// Rutas por ID (GET, PUT, DELETE)
router.route('/:id')
  // GET /api/books/:id: Obtener un libro por ID (Acceso: Público/Todos)
  .get(getBookById) 
  
  // PUT /api/books/:id: Actualizar un libro (Acceso: Solo Administrador)
  .put(protect, checkRole([ADMIN]), updateBook)
  
  // DELETE /api/books/:id: Eliminar un libro (Acceso: Solo Administrador)
  .delete(protect, checkRole([ADMIN]), deleteBook);

module.exports = router;