const { SELECT, UPDATE } = require('@sap/cds').ql

const EN_CURSO = ['Activo', 'Retrasado']
const DIAS_PRESTAMO = 15

// Fecha en formato AAAA-MM-DD, sumando días si hace falta
const fecha = (dias = 0) => {
  const d = new Date()
  d.setDate(d.getDate() + dias)
  return d.toISOString().slice(0, 10)
}

module.exports = (srv) => {
  const { Prestamos, Libros } = srv.entities

  // BEFORE: comprobaciones antes de prestar un libro
  srv.before('CREATE', Prestamos, async (req) => {
    const { socio_ID, libro_ID } = req.data

    // 1. El socio no puede tener dos veces el mismo libro
    const repetido = await SELECT.one.from(Prestamos)
      .where({ socio_ID, libro_ID, estado: { in: EN_CURSO } })
    if (repetido) return req.reject(409, 'Este socio ya tiene este libro prestado')

    // 2. Tiene que quedar algún ejemplar libre
    const libro = await SELECT.one.from(Libros, libro_ID).columns('ejemplares')
    if (!libro) return req.reject(404, 'Libro no encontrado')
    const { enUso } = await SELECT.one.from(Prestamos)
      .columns('count(1) as enUso')
      .where({ libro_ID, estado: { in: EN_CURSO } })
    if (enUso >= libro.ejemplares) return req.reject(409, 'No quedan ejemplares disponibles de este libro')

    // 3. Rellenamos las fechas automáticamente
    req.data.fechaPrestamo = fecha()
    req.data.fechaDevolucionPrevista = fecha(DIAS_PRESTAMO)
    req.data.estado = 'Activo'
  })

  // ON: action para devolver un libro
  srv.on('devolverPrestamo', async (req) => {
    const { prestamoID } = req.data
    const prestamo = await SELECT.one.from(Prestamos, prestamoID)
    if (!prestamo) return req.reject(404, 'Préstamo no encontrado')
    if (prestamo.estado === 'Devuelto') return req.reject(400, 'Este préstamo ya estaba devuelto')

    await UPDATE(Prestamos, prestamoID).with({ estado: 'Devuelto', fechaDevolucion: fecha() })
    return SELECT.one.from(Prestamos, prestamoID)
  })
}
