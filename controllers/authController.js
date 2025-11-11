const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Función auxiliar para generar el JWT
// Se utiliza tanto en el registro como en el login
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d', // El token expirará en 30 días
  });
};

// @desc    Registrar un nuevo usuario
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
  const { name, email, password, role } = req.body;

  try {
    // 1. Verificar si el usuario ya existe
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: 'El usuario ya existe' });
    }

    // 2. Crear un nuevo usuario (el rol por defecto será 'Estudiante' si no se especifica)
    user = new User({
      name,
      email,
      password,
      // Solo permite asignar 'Administrador' si se está creando por primera vez fuera de este controlador
      // o si tienes una lógica de admin predefinida. Por ahora, se mantiene el default 'Estudiante'.
      role: role ? role : 'Estudiante' 
    });
    
    // 3. Hashear la contraseña antes de guardarla
    // Usamos .select('+password') para que Mongoose nos permita acceder al campo 'password' antes de hashearlo, 
    // aunque lo hayamos ocultado con 'select: false' en el modelo.
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);

    // 4. Guardar el usuario en la BD
    await user.save();

    // 5. Responder con el token y datos del usuario
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id), // Generar el token
    });

  } catch (error) {
    res.status(500).json({ 
        message: 'Error al registrar el usuario', 
        error: error.message 
    });
  }
};

// @desc    Autenticar un usuario y obtener token
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    // 1. Buscar el usuario por email. 
    // Usamos .select('+password') para que Mongoose incluya el campo password (oculto) en la búsqueda.
    const user = await User.findOne({ email }).select('+password');

    if (user && (await bcrypt.compare(password, user.password))) {
      // 2. Si el usuario existe y la contraseña coincide
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id), // Generar el token
      });
    } else {
      // 3. Si no encuentra el usuario o la contraseña es incorrecta
      res.status(401).json({ message: 'Credenciales inválidas' });
    }
  } catch (error) {
    res.status(500).json({ 
        message: 'Error al iniciar sesión', 
        error: error.message 
    });
  }
};