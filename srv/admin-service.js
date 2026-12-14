const cds = require('@sap/cds')
const prestamos = require('./handlers/prestamos')
const resenas = require('./handlers/resenas')
const historial = require('./handlers/historial')

module.exports = class AdminService extends cds.ApplicationService {
  init() {
    prestamos(this)
    resenas(this)
    historial(this)
    return super.init()
  }
}
