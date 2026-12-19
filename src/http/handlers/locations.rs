use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{Location, LocationStatus};

#[derive(Serialize)]
pub struct LocationPhotoDto {
    pub id: i64,
    pub url: String,
    pub thumbnail_url: String,
    pub caption: Option<String>,
    pub is_primary: bool,
}

#[derive(Serialize)]
pub struct LocationDetailDto {
    pub id: i64,
    pub name: String,
    pub slug: String,
    pub description: String,
    pub address: String,
    pub latitude: String,
    pub longitude: String,
    pub lat_num: f64,
    pub lng_num: f64,
    pub operating_hours: Option<String>,
    pub contact_info: Option<String>,
    pub status: LocationStatus,
    pub is_demo: bool,
    pub last_verified_at: Option<String>,
    pub updated_at: String,
    pub category: CategorySummary,
    pub regency: RegencySummary,
    pub photos: Vec<LocationPhotoDto>,
}

#[derive(Serialize)]
pub struct CategorySummary {
    pub id: i64,
    pub name: String,
    pub slug: String,
    pub icon_name: String,
    pub marker_color: String,
}

#[derive(Serialize)]
pub struct RegencySummary {
    pub id: i64,
    pub name: String,
    pub slug: String,
}

pub async fn show(location: Location) -> laravel::Result<Page> {
    if location.deleted_at.is_some() {
        laravel::abort!(404);
    }

    let loc = Location::query()
        .with((Location::category, Location::regency, Location::photos))
        .find_or_fail(location.id)
        .await?;

    let category = match loc.category.as_loaded() {
        Some(c) => CategorySummary {
            id: c.id,
            name: c.name.clone(),
            slug: c.slug.clone(),
            icon_name: c.icon_name.clone(),
            marker_color: c.marker_color.clone(),
        },
        None => laravel::abort!(404),
    };

    let regency = match loc.regency.as_loaded() {
        Some(r) => RegencySummary {
            id: r.id,
            name: r.name.clone(),
            slug: r.slug.clone(),
        },
        None => laravel::abort!(404),
    };

    let mut photos: Vec<LocationPhotoDto> = loc
        .photos
        .as_loaded()
        .map(|items| {
            let mut sorted = items.to_vec();
            sorted.sort_by_key(|p| (!p.is_primary, p.sort_order, p.id));
            sorted
                .into_iter()
                .map(|p| LocationPhotoDto {
                    id: p.id,
                    url: format!("/storage/{}", p.file_path),
                    thumbnail_url: format!(
                        "/storage/{}",
                        p.thumbnail_path.as_deref().unwrap_or(&p.file_path)
                    ),
                    caption: p.caption,
                    is_primary: p.is_primary,
                })
                .collect()
        })
        .unwrap_or_default();

    photos.shrink_to_fit();

    let latitude = loc.latitude.to_string();
    let longitude = loc.longitude.to_string();
    let lat_num = latitude.parse::<f64>().unwrap_or(-8.670458);
    let lng_num = longitude.parse::<f64>().unwrap_or(115.212629);

    let detail = LocationDetailDto {
        id: loc.id,
        name: loc.name,
        slug: loc.slug,
        description: loc.description,
        address: loc.address,
        latitude,
        longitude,
        lat_num,
        lng_num,
        operating_hours: loc.operating_hours,
        contact_info: loc.contact_info,
        status: loc.status,
        is_demo: loc.is_demo,
        last_verified_at: loc.last_verified_at.map(|t| t.to_string()),
        updated_at: loc.updated_at.to_string(),
        category,
        regency,
        photos,
    };

    Ok(inertia::render("Locations/Show", props! { location => detail }))
}
