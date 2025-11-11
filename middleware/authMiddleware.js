const jwt = require('jsonwebtoken');
const User = require('../models/User'); // Necesitamos el modelo User

// Middleware 1: Proteger Rutas (Verifica si el usuario está logeado y es válido)
exports.protect = async (req, res, next) => {
  let token;

  // 1. Verificar si hay un token en el encabezado (Header)
  // El formato esperado es: Authorization: "Bearer <token>"
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // 2. Extraer el token
      token = req.headers.authorization.split(' ')[1];

      // 3. Verificar el token y decodificar el payload
      // El payload contiene el ID del usuario que guardamos al generar el token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // 4. Buscar el usuario en la BD (excluyendo la contraseña) y adjuntarlo al objeto de la petición (req)
      // Así, los controladores tendrán acceso al usuario logeado: req.user
      req.user = await User.findById(decoded.id).select('-password'); 

      // 5. Continuar con la siguiente función (el controlador de ruta)
      next();
    } catch (error) {
      console.error(error);
      return res.status(401).json({ 
        message: 'No autorizado, el token ha fallado o expirado' 
      });
    }
  }

  // Si no se encuentra ningún token
  if (!token) {
    return res.status(401).json({ 
      message: 'No autorizado, no hay token' 
    });
  }
};

// Middleware 2: Verificar el Rol (Verifica si el usuario tiene permiso)
// Acepta un array de roles permitidos: checkRole(['Administrador']) o checkRole(['Administrador', 'Estudiante'])
exports.checkRole = (roles) => {
  return (req, res, next) => {
    // req.user viene del middleware 'protect'
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'Acceso denegado. No tiene el rol necesario.'
      });
    }
    // Si el rol es permitido, continuamos
    next();
  };
};