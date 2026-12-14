const { SELECT, UPDATE } = require('@sap/cds').ql

module.exports = (srv) => {
  const { Resenas, Libros } = srv.entities

  // AFTER: cada vez que se crea o cambia una reseña, recalculamos la valoración media del libro
  srv.after(['CREATE', 'UPDATE'], Resenas, async (resena) => {
    let libroID = resena.libro_ID
    if (!libroID) {
      const fila = await SELECT.one.from(Resenas, resena.ID).columns('libro_ID')
      libroID = fila?.libro_ID
    }
    if (!libroID) return

    const { media } = await SELECT.one.from(Resenas)
      .columns('round(avg(puntuacion), 2) as media')
      .where({ libro_ID: libroID })
    await UPDATE(Libros, libroID).with({ valoracionMedia: media })
  })
}
