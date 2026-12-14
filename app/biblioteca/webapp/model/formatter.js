sap.ui.define([], function () {
  "use strict";

  return {
    // Color del estado del préstamo
    estadoState: function (sEstado) {
      switch (sEstado) {
        case "Devuelto": return "Success";
        case "Retrasado": return "Error";
        default: return "Warning";
      }
    },

    // "2026-12-05" -> "05/12/2026"
    fechaTexto: function (sFecha) {
      if (!sFecha) { return ""; }
      var aPartes = sFecha.split("-");
      return aPartes[2] + "/" + aPartes[1] + "/" + aPartes[0];
    },

    // Para las estrellas: sin reseñas = 0
    valoracion: function (vMedia) {
      return vMedia ? Number(vMedia) : 0;
    },

    puedeDevolver: function (sEstado) {
      return sEstado !== "Devuelto";
    }
  };
});
