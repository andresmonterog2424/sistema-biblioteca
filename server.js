// server.js

// ... código anterior

// Importamos la nueva ruta
const authRoutes = require('./routes/authRoutes');
const bookRoutes = require('./routes/bookRoutes');
const loanRoutes = require('./routes/loanRoutes');
const userRoutes = require('./routes/userRoutes'); // <-- Nuevo

// --- Rutas ---
app.get('/', (req, res) => {
  res.send('API de Gestión de Biblioteca activa. ¡A programar!');
});

// Ruta de Autenticación
app.use('/api/auth', authRoutes);

// Ruta de Libros
app.use('/api/books', bookRoutes);

// Ruta de Préstamos
app.use('/api/loans', loanRoutes); 

// Ruta de Usuarios
app.use('/api/users', userRoutes); // <-- Nuevo


// ... código posterior (iniciar servidor)