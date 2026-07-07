using {invoicexschema as db} from '../db/schema';

service InvoicexService {
    entity LevelNames              as projection on db.LevelName;
    entity FieldNames              as projection on db.FieldName;
    entity ApiFields               as projection on db.ApiField;
    entity TemplateTypes           as projection on db.TemplateType;

    @cds.redirection.target
    entity TemplateMasters         as projection on db.TemplateMaster;

    entity TemplateMappings        as projection on db.TemplateMapping;

    entity TemplateMasterWithCount as
        projection on db.TemplateMasterWithCount
        excluding {
            mappings,
            rules
        };

    entity MappingRules            as projection on db.MappingRules;
}
