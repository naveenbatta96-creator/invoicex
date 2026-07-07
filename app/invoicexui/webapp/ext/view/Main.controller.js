// sap.ui.define(
//     [
//         'sap/fe/core/PageController'
//     ],
//     function (PageController) {
//         'use strict';

//         return PageController.extend('invoicex.ui.invoicexui.ext.view.Main', {
//             /**
//              * Called when a controller is instantiated and its View controls (if available) are already created.
//              * Can be used to modify the View before it is displayed, to bind event handlers and do other one-time initialization.
//              * @memberOf invoicex.ui.invoicexui.ext.view.Main
//              */
//             //  onInit: function () {
//             //      PageController.prototype.onInit.apply(this, arguments); // needs to be called to properly initialize the page controller
//             //  },

//             /**
//              * Similar to onAfterRendering, but this hook is invoked before the controller's View is re-rendered
//              * (NOT before the first rendering! onInit() is used for that one!).
//              * @memberOf invoicex.ui.invoicexui.ext.view.Main
//              */
//             //  onBeforeRendering: function() {
//             //
//             //  },

//             /**
//              * Called when the View has been rendered (so its HTML is part of the document). Post-rendering manipulations of the HTML could be done here.
//              * This hook is the same one that SAPUI5 controls get after being rendered.
//              * @memberOf invoicex.ui.invoicexui.ext.view.Main
//              */
//             //  onAfterRendering: function() {
//             //
//             //  },

//             /**
//              * Called when the Controller is destroyed. Use this one to free resources and finalize activities.
//              * @memberOf invoicex.ui.invoicexui.ext.view.Main
//              */
//             //  onExit: function() {
//             //
//             //  }

//             onAddTemplate: function () {
//                 console.log("onAddTemplate");
//             }
//         });
//     }
// );

sap.ui.define(
    [
        'sap/fe/core/PageController',
        'sap/ui/core/Fragment',
        'sap/ui/model/json/JSONModel',
        'sap/m/MessageToast'
    ],
    function (PageController, Fragment, JSONModel, MessageToast) {
        'use strict';

        return PageController.extend('invoicex.ui.invoicexui.ext.view.Main', {

            onAddTemplate: async function () {
                const view = this.getView();

                if (!this._addTemplateDialog) {
                    this._addTemplateDialog = await Fragment.load({
                        id: view.getId(),
                        name: 'invoicex.ui.invoicexui.ext.view.AddTemplateDialog',
                        controller: this
                    });
                    view.addDependent(this._addTemplateDialog);
                }

                // load Template Types for the dropdown
                const oModel = view.getModel();
                const oListBinding = oModel.bindList('/TemplateTypes');
                const aContexts = await oListBinding.requestContexts();

                const oTypesModel = new JSONModel(
                    aContexts.map((ctx) => ctx.getObject())
                );
                this._addTemplateDialog.setModel(oTypesModel, 'templateTypes');

                this._addTemplateDialog.open();
            },

            onConfirmAddTemplate: async function () {
                const view = this.getView();
                const oNameInput = sap.ui.core.Fragment.byId(view.getId(), 'templateNameInput');
                const oTypeSelect = sap.ui.core.Fragment.byId(view.getId(), 'templateTypeSelect');

                const templateName = oNameInput.getValue();
                const templateTypeId = oTypeSelect.getSelectedKey();

                if (!templateName || !templateTypeId) {
                    MessageToast.show('Please fill in all fields');
                    return;
                }

                const oModel = view.getModel();
                const oListBinding = oModel.bindList('/TemplateMasters');
                const oContext = oListBinding.create({
                    templateName: templateName,
                    templateType_ID: templateTypeId,
                    status: 'Active',
                    isStandard: false
                });

                try {
                    await oContext.created();
                    MessageToast.show('Template created');
                    this._addTemplateDialog.close();
                    oNameInput.setValue('');
                } catch (err) {
                    MessageToast.show('Error creating template: ' + err.message);
                }
            },

            onCancelAddTemplate: function () {
                this._addTemplateDialog.close();
            }
        });
    }
);
