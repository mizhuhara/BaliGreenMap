use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("regencies", |table| {
            table.id();
            table.string("code").length(16).unique();
            table.string("name").length(120).unique();
            table.string("area_type").length(20);
            table.string("slug").length(140).unique();
            table.decimal("center_lat", 10, 7);
            table.decimal("center_lng", 10, 7);
            table.small_integer("default_zoom").default(11);
            table.timestamps();
        })
        .await
}
