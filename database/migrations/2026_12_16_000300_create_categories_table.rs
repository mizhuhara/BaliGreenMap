use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("categories", |table| {
            table.id();
            table.string("name").length(120).unique();
            table.string("slug").length(140).unique();
            table.text("description").nullable();
            table.string("icon_name").length(64);
            table.string("marker_color").length(16);
            table.small_integer("sort_order").default(0);
            table.boolean("is_active").default(true);
            table.timestamps();

            table.index(["is_active", "sort_order"]);
        })
        .await
}
