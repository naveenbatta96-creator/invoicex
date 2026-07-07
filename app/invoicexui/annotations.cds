using InvoicexService as service from '../../srv/service';


annotate service.TemplateMasters with @(UI.LineItem: [
    {
        Value: templateName,
        Label: 'Template Name'
    },
    {
        Value: templateType.name,
        Label: 'Template Type'
    },
    {
        Value: status,
        Label: 'Status'
    },
    {
        Value: isStandard,
        Label: 'Standard'
    }
]);
