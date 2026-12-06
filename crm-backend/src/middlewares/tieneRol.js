const tieneRol = (...rolesPermitidos) => {

  return (req, res, next) => {

    if (!req.usuario) {
      return res.status(500).json({
        ok: false,
        mensaje: "JSON WT no validado... Se quiere verificar rol sin validar token"
      });
    }

    //if (!rolesPermitidos.includes(req.usuario.rol)) {
    //  return res.status(403).json({
    //    ok: false,
    //    mensaje: "No tiene permisos"
    //  });
    //}

    //next();
  //};
//};
// convertir roles a minúscula
    const rolUsuario = req.usuario.rol.toLowerCase();
    const roles = rolesPermitidos.map(r => r.toLowerCase());
    console.log("ROL USUARIO:", rolUsuario);
    console.log("ROLES PERMITIDOS:", roles);

    if (!roles.includes(rolUsuario)) {
      return res.status(403).json({
        ok: false,
        mensaje: "No tiene permisos para esta acción"
      });
    }

    next();
  };
};

module.exports = tieneRol;