use app::models::{
    ActivityLog, Category, Location, LocationReport, LocationStatus, LocationSubmission, Regency,
    ReportStatus, SubmissionStatus, User,
};
use app::seeders;
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn map_page_and_geojson_api_filter_locations(app: Application) -> laravel::Result<()> {
    app.seed(seeders::database).await;

    app.get("/map")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Map/Explore")
        .has("categories")
        .has("regencies");

    let all_response = app.get("/api/locations/geojson").await.assert_ok();
    let all_json = all_response.json();
    assert_eq!(all_json["type"], "FeatureCollection");
    assert!(all_json["total"].as_u64().unwrap_or(0) >= 4);

    let filtered = app
        .get("/api/locations/geojson?category=bank-sampah&regency=kabupaten-gianyar")
        .await
        .assert_ok();
    let filtered_json = filtered.json();
    assert_eq!(filtered_json["total"].as_u64(), Some(1));
    assert_eq!(
        filtered_json["features"][0]["properties"]["category_slug"],
        "bank-sampah"
    );

    let empty = app
        .get("/api/locations/geojson?category=tidak-ada")
        .await
        .assert_ok();
    assert_eq!(empty.json()["total"].as_u64(), Some(0));

    Ok(())
}

#[laravel::test]
async fn public_submission_validates_bali_bounds_and_tracks_by_code(
    app: Application,
) -> laravel::Result<()> {
    let category = Category::factory().create().await?;
    let regency = Regency::factory().create().await?;
    let cat_id = category.id.to_string();
    let reg_id = regency.id.to_string();

    app.post("/contribute")
        .form([
            ("submitter_name", "Made Uji"),
            ("category_id", cat_id.as_str()),
            ("regency_id", reg_id.as_str()),
            ("name", "Lokasi Di Luar Bali"),
            ("description", "Harus ditolak validasi batas koordinat Bali."),
            ("address", "Jakarta Pusat"),
            ("latitude", "-6.2088000"),
            ("longitude", "106.8456000"),
        ])
        .await
        .assert_invalid(&["latitude"]);

    let response = app
        .post("/contribute")
        .form([
            ("submitter_name", "Made Uji"),
            ("submitter_email", "made@example.com"),
            ("category_id", cat_id.as_str()),
            ("regency_id", reg_id.as_str()),
            ("name", "Bank Sampah Hijau Sanur"),
            ("description", "Titik penabungan plastik dan kertas warga Sanur."),
            ("address", "Jl. Danau Tamblingan, Sanur, Denpasar"),
            ("latitude", "-8.6933000"),
            ("longitude", "115.2625000"),
        ])
        .await;

    let submission = LocationSubmission::query()
        .filter(LocationSubmission::name.eq("Bank Sampah Hijau Sanur"))
        .first_or_fail()
        .await?;

    assert_eq!(submission.status, SubmissionStatus::Pending);
    assert!(submission.tracking_code.starts_with("BGM-"));

    response.assert_redirect_contains(&submission.tracking_code);

    app.get(&format!("/track?code={}", submission.tracking_code))
        .await
        .assert_ok()
        .assert_inertia()
        .component("Contribute/Track")
        .has("submission");

    Ok(())
}

#[laravel::test]
async fn admin_can_approve_submission_and_log_activity(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    let submission = LocationSubmission::factory().create().await?;

    app.patch(&format!("/admin/submissions/{}", submission.id))
        .acting_as(&admin)
        .form([
            ("decision", "approve"),
            ("admin_notes", "Titik sudah diverifikasi di lapangan."),
        ])
        .await
        .assert_redirect();

    let updated = LocationSubmission::find_or_fail(submission.id).await?;
    assert_eq!(updated.status, SubmissionStatus::Approved);
    let published_id = updated
        .approved_location_id
        .expect("approved submission must link to created location");

    let location = Location::find_or_fail(published_id).await?;
    assert_eq!(location.name, submission.name);
    assert_eq!(location.status, LocationStatus::Active);
    assert!(!location.is_demo);

    let log_exists = ActivityLog::query()
        .filter(
            ActivityLog::action.eq("approve_submission")
                & ActivityLog::subject_id.eq(submission.id),
        )
        .exists()
        .await?;
    assert!(log_exists);

    Ok(())
}

#[laravel::test]
async fn public_report_flow_and_admin_resolution(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    let location = Location::factory().create().await?;

    let response = app
        .post(&format!("/locations/{}/reports", location.slug))
        .form([
            ("reporter_name", "Putu Peduli"),
            ("report_type", "wrong_info"),
            ("description", "Jam buka tutup lebih awal pada hari Minggu."),
        ])
        .await;

    let report = LocationReport::query()
        .filter(LocationReport::location_id.eq(location.id))
        .first_or_fail()
        .await?;

    assert_eq!(report.status, ReportStatus::Pending);
    assert!(report.tracking_code.starts_with("RPT-"));
    response.assert_redirect_contains(&report.tracking_code);

    app.patch(&format!("/admin/reports/{}", report.id))
        .acting_as(&admin)
        .form([
            ("status", "resolved"),
            ("admin_notes", "Jam operasional telah diperbarui."),
        ])
        .await
        .assert_redirect_to("/admin/reports");

    let resolved = LocationReport::find_or_fail(report.id).await?;
    assert_eq!(resolved.status, ReportStatus::Resolved);
    assert!(resolved.handled_by == Some(admin.id));

    Ok(())
}

#[laravel::test]
async fn category_delete_guard_and_admin_rbac(app: Application) -> laravel::Result<()> {
    let contributor = User::factory().create().await?;
    let admin = User::factory().admin().create().await?;
    let category = Category::factory().create().await?;
    let regency = Regency::factory().create().await?;

    create!(Location::factory() {
        category_id: category.id,
        regency_id: regency.id,
    })
    .await?;

    app.get("/admin/categories")
        .acting_as(&contributor)
        .await
        .assert_forbidden();

    app.delete(&format!("/admin/categories/{}", category.slug))
        .acting_as(&admin)
        .await
        .assert_redirect_to("/admin/categories");

    assert!(Category::find(category.id).await?.is_some());

    Ok(())
}
