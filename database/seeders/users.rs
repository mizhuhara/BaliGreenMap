use laravel::db::seeder;
use laravel::model::create;

use crate::models::{User, UserRole};

#[seeder]
pub async fn users() -> laravel::Result<()> {
    User::first_or_create(
        User::email.eq("admin@baligreenmap.id"),
        create!(User {
            name: "Administrator Bali Green Map",
            password: "AdminBaliGreen2026!",
            email_verified_at: laravel::now(),
            role: UserRole::Admin,
            is_active: true,
            ..
        }),
    )
    .await?;

    User::first_or_create(
        User::email.eq("warga@baligreenmap.id"),
        create!(User {
            name: "Made Kontributor",
            password: "WargaBaliGreen2026!",
            email_verified_at: laravel::now(),
            role: UserRole::Contributor,
            is_active: true,
            ..
        }),
    )
    .await?;

    Ok(())
}
