use laravel::db::{Driver, Transaction, col};

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("locations", |table| {
            table.id();
            table.foreign_id("category_id").constrained().restrict_on_delete();
            table.foreign_id("regency_id").constrained().restrict_on_delete();
            table.string("name").length(200);
            table.string("slug").length(220).unique();
            table.text("description");
            table.text("address");
            table.decimal("latitude", 10, 7);
            table.decimal("longitude", 10, 7);
            table.text("operating_hours").nullable();
            table.string("contact_info").length(255).nullable();
            table.string("status").length(32).default("active");
            table.boolean("is_demo").default(false);
            table.foreign_id("created_by").nullable().references("users").null_on_delete();
            table.foreign_id("updated_by").nullable().references("users").null_on_delete();
            table.timestamp("last_verified_at").nullable();
            table.timestamps();
            table.soft_deletes();

            table.check(
                "locations_bali_lat_bounds",
                col("latitude").ge(-8.95) & col("latitude").le(-8.00),
            );
            table.check(
                "locations_bali_lng_bounds",
                col("longitude").ge(114.35) & col("longitude").le(115.80),
            );

            table.index(["status", "category_id", "regency_id"]);
            table.index(["regency_id", "status"]);
            table.index(["is_demo"]);
        })
        .await?;

    if tx.driver() == Driver::Postgres {
        tx.query("ALTER TABLE locations ADD COLUMN geom geography(Point, 4326)")
            .statement()
            .await?;

        tx.query("CREATE INDEX locations_geom_gist_idx ON locations USING GIST (geom)")
            .statement()
            .await?;

        tx.query(
            r#"
            CREATE OR REPLACE FUNCTION sync_locations_geom()
            RETURNS trigger AS $$
            BEGIN
                NEW.geom := ST_SetSRID(
                    ST_MakePoint(NEW.longitude::double precision, NEW.latitude::double precision),
                    4326
                )::geography;
                RETURN NEW;
            END;
            $$ LANGUAGE plpgsql;
            "#,
        )
        .statement()
        .await?;

        tx.query(
            r#"
            CREATE TRIGGER trg_locations_sync_geom
            BEFORE INSERT OR UPDATE OF latitude, longitude ON locations
            FOR EACH ROW
            EXECUTE FUNCTION sync_locations_geom();
            "#,
        )
        .statement()
        .await?;
    }

    Ok(())
}
