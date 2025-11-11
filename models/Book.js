const mongoose = require('mongoose');

const BookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'El título del libro es obligatorio'],
    trim: true
  },
  author: {
    type: String,
    required: [true, 'El autor es obligatorio'],
    trim: true
  },
  isbn: {
    type: String,
    unique: true,
    required: [true, 'El ISBN es obligatorio'],
    trim: true
  },
  // Cantidad total de copias
  totalCopies: {
    type: Number,
    required: [true, 'El número total de copias es obligatorio'],
    default: 1
  },
  // Copias disponibles para préstamo (lo gestionaremos al crear/devolver préstamos)
  availableCopies: {
    type: Number,
    required: true,
    default: 1
  }
  // Podrías añadir más campos como 'category', 'publishedYear', etc.
}, {
  timestamps: true
});

module.exports = mongoose.model('Book', BookSchema);