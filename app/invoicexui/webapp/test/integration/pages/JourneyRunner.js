sap.ui.define([
    "sap/fe/test/JourneyRunner",
	"invoicex/ui/invoicexui/test/integration/pages/TemplateMastersMain"
], function (JourneyRunner, TemplateMastersMain) {
    'use strict';

    var runner = new JourneyRunner({
        launchUrl: sap.ui.require.toUrl('invoicex/ui/invoicexui') + '/test/flp.html#app-preview',
        pages: {
			onTheTemplateMastersMain: TemplateMastersMain
        },
        async: true
    });

    return runner;
});

