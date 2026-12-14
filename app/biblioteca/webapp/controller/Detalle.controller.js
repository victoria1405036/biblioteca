sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/model/json/JSONModel",
  "sap/m/MessageToast",
  "sap/m/MessageBox",
  "biblioteca/model/formatter"
], function (Controller, JSONModel, MessageToast, MessageBox, formatter) {
  "use strict";

  var ISBN_REGEX = /^97[89][0-9]{10}$/;
  var ANIO_REGEX = /^[0-9]{4}$/;

  return Controller.extend("biblioteca.controller.Detalle", {
    formatter: formatter,

    onInit: function () {
      this.getView().setModel(new JSONModel({ esNuevo: false }), "ui");
      var oRouter = this.getOwnerComponent().getRouter();
      oRouter.getRoute("detalle").attachPatternMatched(this._onEditar, this);
      oRouter.getRoute("nuevo").attachPatternMatched(this._onNuevo, this);
    },

    _texto: function (sClave) {
      return this.getOwnerComponent().getModel("i18n").getResourceBundle().getText(sClave);
    },

    // Editar un libro existente: binding de elemento
    _onEditar: function (oEvent) {
      var sId = oEvent.getParameter("arguments").id;
      this.getView().getModel("ui").setProperty("/esNuevo", false);
      this.byId("paginaDetalle").setTitle(this._texto("detalleTitulo"));
      this.getView().setBindingContext(null);
      this.getView().bindElement({ path: "/Libros(" + sId + ")" });
      this._limpiarErrores();
    },

    // Alta de libro: creamos un contexto nuevo (todavía sin guardar)
    _onNuevo: function () {
      this.getView().getModel("ui").setProperty("/esNuevo", true);
      this.byId("paginaDetalle").setTitle(this._texto("nuevoTitulo"));
      this.getView().unbindElement();
      var oLista = this.getView().getModel().bindList("/Libros");
      var oNuevo = oLista.create({ genero: "Novela", ejemplares: 1 });
      this.getView().setBindingContext(oNuevo);
      this._limpiarErrores();
    },

    _limpiarErrores: function () {
      ["inTitulo", "inIsbn", "inAnio"].forEach(function (sId) {
        this.byId(sId).setValueState("None");
      }, this);
    },

    // Marca un campo en rojo (o lo limpia) y devuelve si es correcto
    _comprobar: function (sId, bCorrecto, sMensaje) {
      var oInput = this.byId(sId);
      oInput.setValueState(bCorrecto ? "None" : "Error");
      if (!bCorrecto && sMensaje) { oInput.setValueStateText(this._texto(sMensaje)); }
      return bCorrecto;
    },

    _validar: function () {
      var sTitulo = this.byId("inTitulo").getValue().trim();
      var sIsbn = this.byId("inIsbn").getValue().trim();
      var sAnio = this.byId("inAnio").getValue().trim();

      var bTitulo = this._comprobar("inTitulo", sTitulo !== "");
      var bIsbn = this._comprobar("inIsbn", ISBN_REGEX.test(sIsbn), "isbnIncorrecto");
      var bAnio = this._comprobar("inAnio", sAnio === "" || ANIO_REGEX.test(sAnio), "anioIncorrecto");
      return bTitulo && bIsbn && bAnio;
    },

    onGuardar: function () {
      if (!this._validar()) {
        MessageToast.show(this._texto("camposObligatorios"));
        return;
      }
      var oModel = this.getView().getModel();
      oModel.submitBatch("cambios").then(function () {
        if (oModel.hasPendingChanges("cambios")) {
          MessageBox.error(this._texto("errorGuardar"));
        } else {
          MessageToast.show(this._texto("guardadoOk"));
          this.getOwnerComponent().getRouter().navTo("lista");
        }
      }.bind(this));
    },

    onCancelar: function () {
      this.getView().getModel().resetChanges("cambios");
      this.getOwnerComponent().getRouter().navTo("lista");
    },

    // Llamada a la action devolverPrestamo desde el botón de cada fila
    onDevolver: function (oEvent) {
      var sPrestamoId = oEvent.getSource().getBindingContext().getProperty("ID");
      var oAccion = this.getView().getModel().bindContext("/devolverPrestamo(...)");
      oAccion.setParameter("prestamoID", sPrestamoId);
      oAccion.execute("$auto").then(function () {
        MessageToast.show(this._texto("libroDevuelto"));
        this.byId("tablaPrestamos").getBinding("items").refresh();
      }.bind(this)).catch(function (oError) {
        MessageBox.error(oError.message);
      });
    }
  });
});
