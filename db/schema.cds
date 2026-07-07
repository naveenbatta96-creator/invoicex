namespace invoicexschema;

using {
    cuid,
    managed
} from '@sap/cds/common';

entity LevelName : cuid {
    name : String(100);
}

entity FieldName : cuid {
    name : String(100);
}

entity ApiField : cuid {
    name : String(100);
}

entity TemplateType : cuid {
    name : String(50);
}

entity TemplateMaster : cuid, managed {
    templateName          : String(100);
    templateType          : Association to TemplateType;
    status                : String(20);
    isStandard            : Boolean default false;
    virtual mappingsCount : Integer;
    mappings              : Composition of many TemplateMapping
                                on mappings.template = $self;
    rules                 : Composition of many MappingRules
                                on rules.template = $self;

}

entity TemplateMapping : cuid {
    template      : Association to TemplateMaster;
    apiField      : Association to ApiField;
    levelName     : Association to LevelName;
    fieldName     : Association to FieldName;
    extract       : Boolean default false;
    simulate      : Boolean default false;
    derivedFields : Boolean default false;
    aiConfidence  : Decimal(3, 2);
}

entity MappingRules : cuid {
    template : Association to TemplateMaster;
    sequence : Integer;
    ruleId   : String(100);
    ruleName : String(200);
}

//================================================================
// View for Field Count in a saved template
//================================================================
view TemplateMasterWithCount as
    select from TemplateMaster {
        *,
        (
            select count( * ) from TemplateMapping
            where
                TemplateMapping.template.ID = TemplateMaster.ID
        ) as mappingsCount : Integer
    };
