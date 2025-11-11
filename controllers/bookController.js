const Book = require('../models/Book');

// @desc    Crear un nuevo libro
// @route   POST /api/books
// @access  Private/Admin
exports.createBook = async (req, res) => {
  const { title, author, isbn, totalCopies } = req.body;

  try {
    // 1. Verificar si el libro (por ISBN) ya existe
    const existingBook = await Book.findOne({ isbn });
    if (existingBook) {
      return res.status(400).json({ message: 'Ya existe un libro con este ISBN.' });
    }

    // 2. Crear el nuevo libro
    const book = new Book({
      title,
      author,
      isbn,
      totalCopies,
      availableCopies: totalCopies // Al crearse, todas las copias están disponibles
    });

    // 3. Guardar en la base de datos
    const createdBook = await book.save();
    res.status(201).json(createdBook);

  } catch (error) {
    // Manejo de errores de validación o servidor
    res.status(500).json({ 
        message: 'Error al crear el libro', 
        error: error.message 
    });
  }
};

// @desc    Obtener todos los libros (con búsqueda opcional)
// @route   GET /api/books
// @access  Public (Todos los usuarios pueden ver/buscar)
exports.getBooks = async (req, res) => {
  try {
    // 1. Implementar la funcionalidad de búsqueda por título o autor
    const keyword = req.query.keyword 
        ? {
            $or: [
              // Búsqueda insensible a mayúsculas/minúsculas (i)
              { title: { $regex: req.query.keyword, $options: 'i' } },
              { author: { $regex: req.query.keyword, $options: 'i' } },
            ],
          }
        : {}; // Si no hay keyword, es un objeto vacío (trae todos)

    // 2. Ejecutar la búsqueda
    const books = await Book.find({ ...keyword });

    res.json(books);
    
  } catch (error) {
    res.status(500).json({ 
        message: 'Error al obtener la lista de libros', 
        error: error.message 
    });
  }
};

// @desc    Obtener un libro por ID
// @route   GET /api/books/:id
// @access  Public
exports.getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (book) {
      res.json(book);
    } else {
      res.status(404).json({ message: 'Libro no encontrado' });
    }
  } catch (error) {
    res.status(500).json({ 
        message: 'Error al obtener el libro', 
        error: error.message 
    });
  }
};


// @desc    Actualizar un libro
// @route   PUT /api/books/:id
// @access  Private/Admin
exports.updateBook = async (req, res) => {
  const { title, author, totalCopies } = req.body;

  try {
    const book = await Book.findById(req.params.id);

    if (book) {
      // Calculamos la diferencia entre las copias nuevas y las actuales.
      // Esta diferencia se suma/resta a las copias disponibles.
      const copiesDifference = totalCopies - book.totalCopies;
      
      // Asegurar que no reducimos las copias disponibles a un número negativo
      if (book.availableCopies + copiesDifference < 0) {
        return res.status(400).json({ 
            message: 'No puedes reducir el total de copias porque hay demasiados préstamos activos.' 
        });
      }
      
      // Actualizar campos
      book.title = title || book.title;
      book.author = author || book.author;
      book.totalCopies = totalCopies || book.totalCopies;
      
      // Actualizar copias disponibles
      book.availableCopies += copiesDifference;

      const updatedBook = await book.save();
      res.json(updatedBook);

    } else {
      res.status(404).json({ message: 'Libro no encontrado' });
    }
  } catch (error) {
    res.status(500).json({ 
        message: 'Error al actualizar el libro', 
        error: error.message 
    });
  }
};

// @desc    Eliminar un libro
// @route   DELETE /api/books/:id
// @access  Private/Admin
exports.deleteBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (book) {
      // ⚠️ Importante: Podríamos agregar una verificación aquí para asegurar que no hay préstamos activos
      if (book.totalCopies !== book.availableCopies) {
         return res.status(400).json({ 
             message: 'No se puede eliminar el libro porque tiene copias actualmente prestadas.' 
         });
      }
        
      await Book.deleteOne({ _id: req.params.id });
      res.json({ message: 'Libro eliminado con éxito' });
    } else {
      res.status(404).json({ message: 'Libro no encontrado' });
    }
  } catch (error) {
    res.status(500).json({ 
        message: 'Error al eliminar el libro', 
        error: error.message 
    });
  }
};