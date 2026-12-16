use laravel::db::{Transaction, col};

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("location_submissions", |table| {
            table.id();
            table.string("tracking_code").length(32).unique();
            table
                .foreign_id("submitter_user_id")
                .nullable()
                .references("users")
                .null_on_delete();
            table.string("submitter_name").length(150);
            table.string("submitter_email").length(190).nullable();
            table.string("submitter_phone").length(40).nullable();
            table.foreign_id("category_id").constrained().restrict_on_delete();
            table.foreign_id("regency_id").constrained().restrict_on_delete();
            table.string("name").length(200);
            table.text("description");
            table.text("address");
            table.decimal("latitude", 10, 7);
            table.decimal("longitude", 10, 7);
            table.text("operating_hours").nullable();
            table.text("additional_notes").nullable();
            table.jsonb("staged_photos").default("[]");
            table.string("status").length(32).default("pending");
            table.text("admin_notes").nullable();
            table
                .foreign_id("approved_location_id")
                .nullable()
                .references("locations")
                .null_on_delete();
            table
                .foreign_id("reviewed_by")
                .nullable()
                .references("users")
                .null_on_delete();
            table.timestamp("reviewed_at").nullable();
            table.timestamps();

            table.check(
                "submissions_bali_lat_bounds",
                col("latitude").ge(-8.95) & col("latitude").le(-8.00),
            );
            table.check(
                "submissions_bali_lng_bounds",
                col("longitude").ge(114.35) & col("longitude").le(115.80),
            );

            table.index(["status", "created_at"]);
            table.index(["submitter_user_id", "created_at"]);
        })
        .await
}
