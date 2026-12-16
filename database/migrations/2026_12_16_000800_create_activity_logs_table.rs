use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("activity_logs", |table| {
            table.id();
            table
                .foreign_id("actor_id")
                .nullable()
                .references("users")
                .null_on_delete();
            table.string("action").length(64);
            table.string("subject_type").length(64);
            table.big_integer("subject_id");
            table.string("summary").length(255);
            table.jsonb("changes").nullable();
            table.timestamps();

            table.index(["subject_type", "subject_id"]);
            table.index(["created_at"]);
        })
        .await
}
