const cds = require('@sap/cds')

const { GET, POST, expect } = cds.test(__dirname + '/..')
const admin = { auth: { username: 'admin', password: 'admin' } }
const lucia = { auth: { username: 'lucia', password: 'lucia' } }

const LUCIA = 'a0000000-0000-0000-0000-000000000001'
const CARLOS = 'a0000000-0000-0000-0000-000000000002'
const SOFIA = 'a0000000-0000-0000-0000-000000000003'
const DIEGO = 'a0000000-0000-0000-0000-000000000004'
const SAPIENS = 'c0000000-0000-0000-0000-000000000002'
const BREVISIMA = 'c0000000-0000-0000-0000-000000000003'
const PRINCIPITO = 'c0000000-0000-0000-0000-000000000004'
const RAYUELA = 'c0000000-0000-0000-0000-000000000005'

describe('Biblioteca', () => {
  test('el ranking pone primero el libro más prestado', async () => {
    const { data } = await GET('/odata/v4/admin/RankingPopularidad?$orderby=vecesPrestado desc', admin)
    expect(data.value[0].titulo).to.equal('El principito')
    expect(data.value[0].popularidad).to.equal('Muy popular')
  })

  test('un socio no puede tener dos veces el mismo libro', async () => {
    const repetido = { socio_ID: LUCIA, libro_ID: PRINCIPITO }
    await expect(POST('/odata/v4/admin/Prestamos', repetido, admin)).to.be.rejectedWith(/409/)
  })

  test('no se puede prestar un libro sin ejemplares libres', async () => {
    const sinStock = { socio_ID: SOFIA, libro_ID: SAPIENS }
    await expect(POST('/odata/v4/admin/Prestamos', sinStock, admin)).to.be.rejectedWith(/409/)
  })

  test('un préstamo nuevo se crea activo y con fecha de devolución', async () => {
    const { data } = await POST('/odata/v4/admin/Prestamos', { socio_ID: DIEGO, libro_ID: RAYUELA }, admin)
    expect(data.estado).to.equal('Activo')
    expect(data.fechaDevolucionPrevista).to.exist
  })

  test('devolverPrestamo marca el préstamo como devuelto', async () => {
    const { data } = await POST('/odata/v4/admin/devolverPrestamo',
      { prestamoID: 'e0000000-0000-0000-0000-000000000002' }, admin)
    expect(data.estado).to.equal('Devuelto')
    expect(data.fechaDevolucion).to.exist
  })

  test('al añadir una reseña se recalcula la valoración del libro', async () => {
    await POST('/odata/v4/admin/Resenas', { libro_ID: BREVISIMA, socio_ID: LUCIA, puntuacion: 4 }, admin)
    const { data } = await GET(`/odata/v4/admin/Libros(${BREVISIMA})`, admin)
    expect(Number(data.valoracionMedia)).to.equal(4)
  })

  test('getHistorial devuelve los préstamos del socio', async () => {
    const { data } = await GET(`/odata/v4/admin/getHistorial(socioID=${CARLOS})`, admin)
    expect(data.socio).to.equal('Carlos Gómez Ríos')
    expect(data.totalPrestamos).to.equal(3)
  })

  test('un socio solo ve sus propios préstamos', async () => {
    const { data } = await GET('/odata/v4/socio/MisPrestamos', lucia)
    expect(data.value.length).to.be.greaterThan(0)
    expect(data.value.every((p) => p.usuario === 'lucia')).to.equal(true)
  })

  test('un socio no puede entrar al servicio de administración', async () => {
    await expect(GET('/odata/v4/admin/Libros', lucia)).to.be.rejectedWith(/403/)
  })
})
