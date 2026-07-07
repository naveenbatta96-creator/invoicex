import cds from '@sap/cds';

export default cds.service.impl(async function () {
    const { TemplateMasters, TemplateMappings } = this.entities;

    this.after('CREATE', TemplateMasters, async (data, req) => {
        if (data.isStandard) return;

        const tx = cds.transaction(req);

        const standard = await tx.run(
            SELECT.one.from(TemplateMasters)
                .where({ templateType_ID: data.templateType_ID, isStandard: true })
        );
        if (!standard) return;

        const standardMappings = await tx.run(
            SELECT.from(TemplateMappings).where({ template_ID: standard.ID })
        );

        const clones = standardMappings.map(m => ({
            template_ID: data.ID,
            levelName_ID: m.levelName_ID,
            fieldName_ID: m.fieldName_ID,
            apiField_ID: m.apiField_ID
        }));

        if (clones.length) {
            await tx.run(INSERT.into(TemplateMappings).entries(clones));
        }
    });
});