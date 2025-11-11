const User = require('../models/User');

// @desc    Obtener la lista de todos los usuarios
// @route   GET /api/users
// @access  Private/Admin
exports.getUsers = async (req, res) => {
  try {
    // Buscamos a todos los usuarios, pero EXCLUIMOS la contraseña.
    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ 
        message: 'Error al obtener la lista de usuarios', 
        error: error.message 
    });
  }
};

// @desc    Obtener un usuario por ID
// @route   GET /api/users/:id
// @access  Private/Admin
exports.getUserById = async (req, res) => {
  try {
    // Buscamos el usuario por ID y EXCLUIMOS la contraseña.
    const user = await User.findById(req.params.id).select('-password');

    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: 'Usuario no encontrado' });
    }
  } catch (error) {
    res.status(500).json({ 
        message: 'Error al obtener el usuario', 
        error: error.message 
    });
  }
};

// @desc    Actualizar la información y el rol de un usuario
// @route   PUT /api/users/:id
// @access  Private/Admin
exports.updateUser = async (req, res) => {
  // Solo permitimos actualizar el nombre, el email y el rol.
  const { name, email, role } = req.body; 

  try {
    const user = await User.findById(req.params.id);

    if (user) {
      // 1. Actualizar campos
      user.name = name || user.name;
      user.email = email || user.email;
      
      // 2. Lógica de actualización de rol: 
      // Si el rol viene en el cuerpo y es un rol válido, lo actualizamos.
      const validRoles = ['Administrador', 'Estudiante'];
      if (role && validRoles.includes(role)) {
          user.role = role;
      }
      
      // 3. Si el usuario actualizando es el mismo que está logeado, 
      // NO le permitimos cambiar su propio rol. Esto previene que un admin
      // se degrade accidentalmente a estudiante y pierda el acceso al panel.
      if (req.user._id.toString() === user._id.toString() && user.role !== req.user.role) {
          return res.status(403).json({
              message: 'No puedes cambiar tu propio rol desde esta ruta.'
          });
      }


      const updatedUser = await user.save();
      
      // Devolvemos el usuario actualizado excluyendo la contraseña
      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
      });

    } else {
      res.status(404).json({ message: 'Usuario no encontrado' });
    }
  } catch (error) {
    res.status(500).json({ 
        message: 'Error al actualizar el usuario', 
        error: error.message 
    });
  }
};

// @desc    Eliminar un usuario
// @route   DELETE /api/users/:id
// @access  Private/Admin
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (user) {
      // ⚠️ TAREA ADICIONAL: Se recomienda verificar que el usuario no tenga préstamos activos antes de eliminarlo.
      // Por ahora, solo lo eliminamos.
      
      // No permitir que un administrador se elimine a sí mismo
      if (req.user._id.toString() === user._id.toString()) {
          return res.status(403).json({
              message: 'No puedes eliminar tu propia cuenta de administrador.'
          });
      }
        
      await User.deleteOne({ _id: req.params.id });
      res.json({ message: 'Usuario eliminado con éxito' });
    } else {
      res.status(404).json({ message: 'Usuario no encontrado' });
    }
  } catch (error) {
    res.status(500).json({ 
        message: 'Error al eliminar el usuario', 
        error: error.message 
    });
  }
};