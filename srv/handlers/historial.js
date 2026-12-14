const { SELECT } = require('@sap/cds').ql

module.exports = (srv) => {
  const { Socios, Prestamos } = srv.entities

  // ON: function que devuelve el historial de préstamos de un socio
  srv.on('getHistorial', async (req) => {
    const { socioID } = req.data
    const socio = await SELECT.one.from(Socios, socioID)
    if (!socio) return req.reject(404, 'Socio no encontrado')

    const prestamos = await SELECT.from(Prestamos)
      .columns('libro.titulo as libro', 'fechaPrestamo', 'estado')
      .where({ socio_ID: socioID })
      .orderBy('fechaPrestamo desc')

    return {
      socio: `${socio.nombre} ${socio.apellidos}`,
      totalPrestamos: prestamos.length,
      prestamosActivos: prestamos.filter((p) => p.estado !== 'Devuelto').length,
      prestamos
    }
  })
}
