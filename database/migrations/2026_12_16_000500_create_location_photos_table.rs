use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("location_photos", |table| {
            table.id();
            table.foreign_id("location_id").constrained().cascade_on_delete();
            table.string("file_path").length(500);
            table.string("thumbnail_path").length(500).nullable();
            table.string("caption").length(255).nullable();
            table.boolean("is_primary").default(false);
            table.small_integer("sort_order").default(0);
            table.timestamps();

            table.index(["location_id", "is_primary", "sort_order"]);
        })
        .await
}
