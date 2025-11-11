const Loan = require('../models/Loan');
const Book = require('../models/Book');
const mongoose = require('mongoose');

// Función auxiliar para calcular la fecha de devolución (ejemplo: 7 días)
const calculateDueDate = () => {
  const date = new Date();
  date.setDate(date.getDate() + 7); // Préstamo por 7 días
  return date;
};

// @desc    Crear un nuevo préstamo (el usuario logeado es el prestatario)
// @route   POST /api/loans
// @access  Private/Admin (Solo administradores pueden registrar préstamos)
exports.createLoan = async (req, res) => {
  // El administrador envía el ID del usuario al que se le presta el libro
  const { bookId, userId } = req.body;
  
  // Usamos una sesión de Mongoose para asegurar que el préstamo y la actualización del libro
  // se hagan de forma atómica (si falla una, la otra se revierte)
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const book = await Book.findById(bookId).session(session);

    if (!book) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ message: 'Libro no encontrado.' });
    }

    // 1. Verificar disponibilidad de copias
    if (book.availableCopies <= 0) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: 'No hay copias disponibles de este libro.' });
    }
    
    // 2. Verificar si el usuario ya tiene esta copia prestada y sin devolver
    const existingLoan = await Loan.findOne({
      user: userId,
      book: bookId,
      returned: false
    }).session(session);
    
    if (existingLoan) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: 'Este usuario ya tiene esta copia prestada.' });
    }
    
    // 3. Crear el Préstamo
    const loan = new Loan({
      user: userId,
      book: bookId,
      dueDate: calculateDueDate(),
      loanDate: new Date()
    });

    await loan.save({ session });

    // 4. Actualizar la disponibilidad del libro
    book.availableCopies -= 1;
    await book.save({ session });

    // 5. Confirmar transacción
    await session.commitTransaction();
    session.endSession();

    // 6. Responder con el préstamo creado (con los datos del libro populados para el frontend)
    const populatedLoan = await Loan.findById(loan._id).populate('book', 'title author isbn').populate('user', 'name email');
    res.status(201).json(populatedLoan);

  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    res.status(500).json({ 
        message: 'Error al registrar el préstamo', 
        error: error.message 
    });
  }
};


// @desc    Listar préstamos (Todos para Admin, solo propios para Estudiante)
// @route   GET /api/loans
// @access  Private
exports.getLoans = async (req, res) => {
  const { user } = req; // Objeto user adjuntado por el middleware 'protect'
  let query = {};

  try {
    // Si el usuario es 'Estudiante', solo ve sus propios préstamos
    if (user.role === 'Estudiante') {
      query.user = user._id;
    }
    
    // Si el usuario es 'Administrador', la query está vacía y ve todos los préstamos.

    // Ejecutar la búsqueda y 'popular' los datos de los libros y usuarios para visualización
    const loans = await Loan.find(query)
      .populate('user', 'name email role')
      .populate('book', 'title author isbn');

    res.json(loans);

  } catch (error) {
    res.status(500).json({ 
        message: 'Error al obtener los préstamos', 
        error: error.message 
    });
  }
};


// @desc    Devolver un libro (Marca un préstamo como devuelto)
// @route   PUT /api/loans/:id/return
// @access  Private/Admin
exports.returnLoan = async (req, res) => {
  const loanId = req.params.id;
  
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const loan = await Loan.findById(loanId).session(session);

    if (!loan) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ message: 'Préstamo no encontrado.' });
    }

    if (loan.returned) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: 'Este libro ya fue devuelto.' });
    }
    
    // 1. Marcar el préstamo como devuelto
    loan.returned = true;
    loan.returnDate = new Date();
    await loan.save({ session });

    // 2. Aumentar la disponibilidad del libro
    const book = await Book.findById(loan.book).session(session);
    if (book) {
      book.availableCopies += 1;
      await book.save({ session });
    }

    // 3. Confirmar transacción
    await session.commitTransaction();
    session.endSession();

    const populatedLoan = await Loan.findById(loan._id).populate('book', 'title author isbn').populate('user', 'name email');
    res.json(populatedLoan);

  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    res.status(500).json({ 
        message: 'Error al procesar la devolución', 
        error: error.message 
    });
  }
};