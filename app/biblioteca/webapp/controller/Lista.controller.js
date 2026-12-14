sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/model/Filter",
  "sap/ui/model/FilterOperator",
  "biblioteca/model/formatter"
], function (Controller, Filter, FilterOperator, formatter) {
  "use strict";

  return Controller.extend("biblioteca.controller.Lista", {
    formatter: formatter,

    onInit: function () {
      // Al volver a la lista refrescamos por si se ha creado o editado algo
      this.getOwnerComponent().getRouter().getRoute("lista").attachPatternMatched(function () {
        this.byId("tablaLibros").getBinding("items").refresh();
      }, this);
    },

    onBuscar: function () {
      var aFiltros = [];
      var sTexto = this.byId("buscador").getValue();
      var sGenero = this.byId("comboGenero").getSelectedKey();

      if (sTexto) {
        aFiltros.push(new Filter({ path: "titulo", operator: FilterOperator.Contains, value1: sTexto, caseSensitive: false }));
      }
      if (sGenero) {
        aFiltros.push(new Filter("genero", FilterOperator.EQ, sGenero));
      }

      this.byId("tablaLibros").getBinding("items").filter(aFiltros);
    },

    onLimpiar: function () {
      this.byId("buscador").setValue("");
      this.byId("comboGenero").setSelectedKey(null);
      this.onBuscar();
    },

    onVerLibro: function (oEvent) {
      var sId = oEvent.getSource().getBindingContext().getProperty("ID");
      this.getOwnerComponent().getRouter().navTo("detalle", { id: sId });
    },

    onNuevo: function () {
      this.getOwnerComponent().getRouter().navTo("nuevo");
    }
  });
});
