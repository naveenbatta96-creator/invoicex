sap.ui.define([
    "sap/m/MessageToast",
    "sap/m/MessageBox"
], function (MessageToast, MessageBox) {
    'use strict';
    return {
        /**
         * Deletes the template row this button belongs to.
         *
         * @param oEvent the event object provided by the event provider.
         */
        onPress: function (oEvent) {
            const oButton = oEvent.getSource();
            const oContext = oButton.getBindingContext();

            if (!oContext) return;

            const sTemplateName = oContext.getProperty('templateName');

            MessageBox.confirm(
                `Delete template "${ sTemplateName }"? This cannot be undone.`,
                {
                    onClose: async function (sAction) {
                        if (sAction !== MessageBox.Action.OK) return;

                        try {
                            await oContext.delete();
                            MessageToast.show('Template deleted');
                        } catch (err) {
                            MessageToast.show('Error deleting: ' + err.message);
                        }
                    }
                }
            );
        }
    };
});