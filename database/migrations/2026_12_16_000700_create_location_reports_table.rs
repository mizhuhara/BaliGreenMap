use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("location_reports", |table| {
            table.id();
            table.string("tracking_code").length(32).unique();
            table.foreign_id("location_id").constrained().cascade_on_delete();
            table
                .foreign_id("reporter_user_id")
                .nullable()
                .references("users")
                .null_on_delete();
            table.string("reporter_name").length(150).nullable();
            table.string("reporter_contact").length(190).nullable();
            table.string("report_type").length(40);
            table.text("description");
            table.string("evidence_photo_path").length(500).nullable();
            table.string("status").length(32).default("pending");
            table.text("admin_notes").nullable();
            table
                .foreign_id("handled_by")
                .nullable()
                .references("users")
                .null_on_delete();
            table.timestamp("handled_at").nullable();
            table.timestamps();

            table.index(["status", "created_at"]);
            table.index(["location_id", "status"]);
            table.index(["reporter_user_id", "created_at"]);
        })
        .await
}
