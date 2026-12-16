use laravel::inertia::{self, Page, props};
use serde::Serialize;

use crate::models::{Category, Location, LocationStatus, Regency};

#[derive(Serialize)]
pub struct HomeStats {
    pub locations: u64,
    pub categories: u64,
    pub regencies: u64,
}

#[laravel::auth::page(home)]
pub async fn show() -> laravel::Result<Page> {
    let locations = Location::query()
        .filter(Location::deleted_at.is_null() & Location::status.eq(LocationStatus::Active))
        .count()
        .await?;
    let categories = Category::query()
        .filter(Category::is_active.eq(true))
        .count()
        .await?;
    let regencies = Regency::query().count().await?;

    let stats = HomeStats {
        locations,
        categories,
        regencies,
    };

    Ok(inertia::render("Home", props! { stats }))
}
