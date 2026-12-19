use laravel::inertia::{self, Page, props};
use laravel::model::Load;
use serde::Serialize;

use crate::models::{Category, Location, LocationPhoto, LocationStatus, Regency};

#[derive(Serialize)]
pub struct HomeStats {
    pub locations: u64,
    pub categories: u64,
    pub regencies: u64,
}

#[derive(Serialize)]
pub struct HomeCategory {
    pub id: i64,
    pub name: String,
    pub slug: String,
    pub description: Option<String>,
    pub icon_name: String,
    pub marker_color: String,
    pub locations_count: u64,
}

#[derive(Serialize)]
pub struct HomeLocationItem {
    pub id: i64,
    pub name: String,
    pub slug: String,
    pub address: String,
    pub status: LocationStatus,
    pub is_demo: bool,
    pub category_name: String,
    pub category_slug: String,
    pub marker_color: String,
    pub regency_name: String,
    pub primary_photo_url: Option<String>,
    pub updated_at: String,
}

#[laravel::auth::page(home)]
pub async fn show() -> laravel::Result<Page> {
    let locations_count = Location::query()
        .filter(Location::deleted_at.is_null() & Location::status.eq(LocationStatus::Active))
        .count()
        .await?;
    let categories_raw = Category::query()
        .filter(Category::is_active.eq(true))
        .order_by(Category::sort_order.asc())
        .order_by(Category::name.asc())
        .get()
        .await?;
    let regencies_count = Regency::query().count().await?;

    let mut categories = Vec::with_capacity(categories_raw.len());
    for cat in &categories_raw {
        let count = Location::query()
            .filter(
                Location::deleted_at.is_null()
                    & Location::status.eq(LocationStatus::Active)
                    & Location::category_id.eq(cat.id),
            )
            .count()
            .await?;

        categories.push(HomeCategory {
            id: cat.id,
            name: cat.name.clone(),
            slug: cat.slug.clone(),
            description: cat.description.clone(),
            icon_name: cat.icon_name.clone(),
            marker_color: cat.marker_color.clone(),
            locations_count: count,
        });
    }

    let latest_raw = Location::query()
        .filter(Location::deleted_at.is_null() & Location::status.eq(LocationStatus::Active))
        .with((Location::category, Location::regency, Location::photos))
        .order_by(Location::updated_at.desc())
        .order_by(Location::id.desc())
        .limit(6)
        .get()
        .await?;

    let latest_locations: Vec<HomeLocationItem> = latest_raw
        .into_iter()
        .map(|loc| {
            let (category_name, category_slug, marker_color) = match loc.category.as_loaded() {
                Some(c) => (c.name.clone(), c.slug.clone(), c.marker_color.clone()),
                None => (String::new(), String::new(), "#2D6A4F".to_owned()),
            };
            let regency_name = loc
                .regency
                .as_loaded()
                .map(|r| r.name.clone())
                .unwrap_or_default();
            let primary_photo_url = loc.photos.as_loaded().and_then(|photos| {
                photos
                    .iter()
                    .find(|p| p.is_primary)
                    .or_else(|| photos.first())
                    .map(photo_public_url)
            });

            HomeLocationItem {
                id: loc.id,
                name: loc.name,
                slug: loc.slug,
                address: loc.address,
                status: loc.status,
                is_demo: loc.is_demo,
                category_name,
                category_slug,
                marker_color,
                regency_name,
                primary_photo_url,
                updated_at: loc.updated_at.to_string(),
            }
        })
        .collect();

    let stats = HomeStats {
        locations: locations_count,
        categories: categories.len() as u64,
        regencies: regencies_count,
    };

    Ok(inertia::render(
        "Home",
        props! {
            stats,
            categories,
            latestLocations => latest_locations,
        },
    ))
}

fn photo_public_url(photo: &LocationPhoto) -> String {
    let path = photo.thumbnail_path.as_deref().unwrap_or(&photo.file_path);
    format!("/storage/{path}")
}
