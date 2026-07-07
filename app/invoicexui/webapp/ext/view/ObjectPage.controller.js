sap.ui.define(
    [
        'sap/fe/core/PageController',
        'sap/ui/core/Fragment',
        'sap/ui/model/json/JSONModel',
        'sap/m/MessageToast'
    ],
    function (PageController, Fragment, JSONModel, MessageToast) {
        'use strict';

        return PageController.extend('invoicex.ui.invoicexui.ext.view.ObjectPage', {

            onNavBack: function () {
                if (this.getRouterProxy) {
                    this.getRouterProxy().navBack();
                } else {
                    window.history.back();
                }
            },

            formatLevelState: function (sLevelName) {
                switch (sLevelName) {
                    case 'Header':
                        return 'Success';
                    case 'Item':
                        return 'Information';
                    default:
                        return 'None';
                }
            },

            onAutoMapping: function () {
                // TODO: trigger auto-mapping logic
            },
            onAiTraining: function () {
                // TODO: trigger AI-based field derivation
            },

            onAddFields: async function () {
                const view = this.getView();

                if (!this._addFieldDialog) {
                    this._addFieldDialog = await Fragment.load({
                        id: view.getId(),
                        name: 'invoicex.ui.invoicexui.ext.view.AddFieldDialog',
                        controller: this
                    });
                    view.addDependent(this._addFieldDialog);
                }

                // load Level Names for the dropdown
                const oModel = view.getModel();
                const oListBinding = oModel.bindList('/LevelNames');
                const aContexts = await oListBinding.requestContexts();

                const oLevelsModel = new JSONModel(
                    aContexts.map((ctx) => ctx.getObject())
                );
                this._addFieldDialog.setModel(oLevelsModel, 'levelNames');

                // reset fields
                sap.ui.core.Fragment.byId(view.getId(), 'fieldNameInput').setValue('');
                sap.ui.core.Fragment.byId(view.getId(), 'apiFieldInput').setValue('');

                this._addFieldDialog.open();
            },

            onConfirmAddField: async function () {
                const view = this.getView();
                const oLevelSelect = sap.ui.core.Fragment.byId(view.getId(), 'fieldLevelSelect');
                const oFieldNameInput = sap.ui.core.Fragment.byId(view.getId(), 'fieldNameInput');
                const oApiFieldInput = sap.ui.core.Fragment.byId(view.getId(), 'apiFieldInput');

                const levelId = oLevelSelect.getSelectedKey();
                const fieldName = oFieldNameInput.getValue().trim();
                const apiField = oApiFieldInput.getValue().trim();

                if (!levelId || !fieldName) {
                    MessageToast.show('Please select a Level and enter a Field Name');
                    return;
                }

                const oModel = view.getModel();

                try {
                    // 1. create the FieldName master record
                    const oFieldNameListBinding = oModel.bindList('/FieldNames');
                    const oFieldNameContext = oFieldNameListBinding.create({ name: fieldName });
                    await oFieldNameContext.created();
                    const fieldNameId = oFieldNameContext.getProperty('ID');

                    // 2. create the ApiField master record, only if provided
                    let apiFieldId = null;
                    if (apiField) {
                        const oApiFieldListBinding = oModel.bindList('/ApiFields');
                        const oApiFieldContext = oApiFieldListBinding.create({ name: apiField });
                        await oApiFieldContext.created();
                        apiFieldId = oApiFieldContext.getProperty('ID');
                    }

                    // 3. create the TemplateMapping row, linking template + level + new field + new api field
                    const oPageContext = view.getBindingContext();
                    const oMappingListBinding = oModel.bindList('mappings', oPageContext);
                    const oMappingContext = oMappingListBinding.create({
                        levelName_ID: levelId,
                        fieldName_ID: fieldNameId,
                        apiField_ID: apiFieldId,
                        extract: false,
                        simulate: false,
                        derivedFields: false
                    });
                    await oMappingContext.created();

                    MessageToast.show('Field added');
                    this._addFieldDialog.close();
                } catch (err) {
                    MessageToast.show('Error adding field: ' + err.message);
                }
            },

            onCancelAddField: function () {
                this._addFieldDialog.close();
            },

            onAddRule: async function () {
                const view = this.getView();

                if (!this._addRuleDialog) {
                    this._addRuleDialog = await Fragment.load({
                        id: view.getId(),
                        name: 'invoicex.ui.invoicexui.ext.view.AddRuleDialog',
                        controller: this
                    });
                    view.addDependent(this._addRuleDialog);
                }

                // reset fields to defaults each time it opens
                const oSeqInput = sap.ui.core.Fragment.byId(view.getId(), 'ruleSequenceInput');
                const oIdInput = sap.ui.core.Fragment.byId(view.getId(), 'ruleIdInput');
                const oNameInput = sap.ui.core.Fragment.byId(view.getId(), 'ruleNameInput');

                oSeqInput.setValue(1);
                oIdInput.setValue('');
                oNameInput.setValue('');

                this._addRuleDialog.open();
            },

            onConfirmAddRule: async function () {
                const view = this.getView();
                const oSeqInput = sap.ui.core.Fragment.byId(view.getId(), 'ruleSequenceInput');
                const oIdInput = sap.ui.core.Fragment.byId(view.getId(), 'ruleIdInput');
                const oNameInput = sap.ui.core.Fragment.byId(view.getId(), 'ruleNameInput');

                const sequence = oSeqInput.getValue();
                const ruleId = oIdInput.getValue();
                const ruleName = oNameInput.getValue();

                if (!ruleId || !ruleName) {
                    MessageToast.show('Please fill in Rule ID and Rule Name');
                    return;
                }

                const oContext = view.getBindingContext();
                const oModel = view.getModel();
                const oListBinding = oModel.bindList('rules', oContext);

                const oNewContext = oListBinding.create({
                    sequence: parseInt(sequence, 10),
                    ruleId: ruleId,
                    ruleName: ruleName
                });

                try {
                    await oNewContext.created();
                    MessageToast.show('Rule added');
                    this._addRuleDialog.close();
                } catch (err) {
                    MessageToast.show('Error adding rule: ' + err.message);
                }
            },

            onCancelAddRule: function () {
                this._addRuleDialog.close();
            },

            onDeleteRule: async function (oEvent) {
                const oButton = oEvent.getSource();
                const oContext = oButton.getBindingContext();
                if (!oContext) return;

                try {
                    await oContext.delete();
                } catch (err) {
                    MessageToast.show('Error deleting rule: ' + err.message);
                }
            },

            onToggleMappingFlag: function (oEvent) {
                const oCheckBox = oEvent.getSource();
                const oContext = oCheckBox.getBindingContext();
                const bSelected = oEvent.getParameter('selected');

                // figure out which property this checkbox is bound to
                const sBindingPath = oCheckBox.getBinding('selected').getPath();

                oContext.setProperty(sBindingPath, bSelected);
            }
        });
    }
);