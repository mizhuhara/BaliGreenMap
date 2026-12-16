use app::http::handlers::{admin, auth, home};
use app::models::{Category, Location, Regency, User, UserRole};
use app::seeders;
use laravel::db;
use laravel::model::{create, update};
use laravel::testing::prelude::*;

#[laravel::test]
async fn public_homepage_renders_without_login(app: Application) -> laravel::Result<()> {
    app.seed(seeders::database).await;

    app.get("/")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Home")
        .has("stats");

    Ok(())
}

#[laravel::test]
async fn contributor_registration_prevents_role_escalation(app: Application) -> laravel::Result<()> {
    let response = app
        .post("/register")
        .form([
            ("name", "Wayan Hijau"),
            ("email", "Wayan@BaliGreenMap.id"),
            ("password", "BaliHijau2026!"),
            ("password_confirmation", "BaliHijau2026!"),
            ("role", "admin"),
        ])
        .await;

    response.assert_redirect_to_route(home::show, ());

    let user = User::query()
        .filter(User::email.eq("wayan@baligreenmap.id"))
        .first_or_fail()
        .await?;

    assert_eq!(user.role, UserRole::Contributor);
    assert!(user.is_active);

    Ok(())
}

#[laravel::test]
async fn login_routes_by_role_and_blocks_inactive_users(app: Application) -> laravel::Result<()> {
    let admin_user = create!(User::factory().admin() {
        email: "ketut.admin@baligreenmap.id",
        password: "SecretPassword123!",
    })
    .await?;

    app.post("/login")
        .form([
            ("email", admin_user.email.as_str()),
            ("password", "SecretPassword123!"),
        ])
        .await
        .assert_redirect_to_route(admin::dashboard::show, ());

    let inactive_user = create!(User::factory().inactive() {
        email: "suspended@baligreenmap.id",
        password: "SecretPassword123!",
    })
    .await?;

    app.post("/logout").await;

    app.post("/login")
        .form([
            ("email", inactive_user.email.as_str()),
            ("password", "SecretPassword123!"),
        ])
        .await
        .assert_invalid(&["email"]);

    Ok(())
}

#[laravel::test]
async fn admin_routes_enforce_authentication_and_admin_policy(
    app: Application,
) -> laravel::Result<()> {
    app.get("/admin")
        .await
        .assert_redirect_to_route(auth::sessions::create, ());

    let contributor = User::factory().create().await?;
    app.get("/admin")
        .acting_as(&contributor)
        .await
        .assert_forbidden();

    let admin_user = User::factory().admin().create().await?;
    app.get("/admin")
        .acting_as(&admin_user)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Dashboard")
        .has("stats");

    let mut deactivated_admin = admin_user;
    update!(deactivated_admin { is_active: false }).await?;

    app.get("/admin")
        .acting_as(&deactivated_admin)
        .await
        .assert_redirect_to("/login");

    Ok(())
}

#[laravel::test]
async fn seeders_and_postgis_spatial_trigger_populate_bali_data(
    app: Application,
) -> laravel::Result<()> {
    app.seed(seeders::database).await;

    assert_eq!(Regency::query().count().await?, 9);
    assert_eq!(Category::query().count().await?, 8);

    let demo_locations = Location::query()
        .filter(Location::is_demo.eq(true))
        .get()
        .await?;
    assert!(!demo_locations.is_empty());

    let sample_id = demo_locations[0].id;
    let wkt = db::query!("SELECT ST_AsText(geom::geometry) FROM locations WHERE id = {sample_id}")
        .scalar::<String>()
        .await?
        .unwrap_or_default();

    assert!(wkt.starts_with("POINT(115."));

    Ok(())
}
