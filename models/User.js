const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  // Información de autenticación
  email: {
    type: String,
    required: [true, 'El correo electrónico es obligatorio'],
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: [true, 'La contraseña es obligatoria'],
    select: false // No devolver la contraseña al buscar usuarios
  },
  // Roles para la autorización
  role: {
    type: String,
    enum: ['Administrador', 'Estudiante'],
    default: 'Estudiante'
  },
  // Información básica
  name: {
    type: String,
    required: [true, 'El nombre es obligatorio']
  }
  // No necesitamos un campo para el historial de préstamos aquí,
  // ya que los préstamos referenciarán al usuario (relación inversa).
}, {
  timestamps: true // Añade createdAt y updatedAt
});

module.exports = mongoose.model('User', UserSchema);