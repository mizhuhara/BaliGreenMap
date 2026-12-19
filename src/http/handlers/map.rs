use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{Category, Regency};

#[laravel::query]
pub struct MapFilters {
    pub q: Option<String>,
    pub category: Option<String>,
    pub regency: Option<String>,
}

#[derive(Serialize)]
pub struct MapCategory {
    pub id: i64,
    pub name: String,
    pub slug: String,
    pub icon_name: String,
    pub marker_color: String,
}

#[derive(Serialize)]
pub struct MapRegency {
    pub id: i64,
    pub name: String,
    pub slug: String,
    pub area_type: String,
    pub center_lat: f64,
    pub center_lng: f64,
    pub default_zoom: i16,
}

pub async fn show(Query(filters): Query<MapFilters>) -> laravel::Result<Page> {
    let categories: Vec<MapCategory> = Category::query()
        .filter(Category::is_active.eq(true))
        .order_by(Category::sort_order.asc())
        .order_by(Category::name.asc())
        .get()
        .await?
        .into_iter()
        .map(|c| MapCategory {
            id: c.id,
            name: c.name,
            slug: c.slug,
            icon_name: c.icon_name,
            marker_color: c.marker_color,
        })
        .collect();

    let regencies: Vec<MapRegency> = Regency::query()
        .order_by(Regency::name.asc())
        .get()
        .await?
        .into_iter()
        .map(|r| MapRegency {
            id: r.id,
            name: r.name,
            slug: r.slug,
            area_type: format!("{:?}", r.area_type).to_lowercase(),
            center_lat: r.center_lat.to_string().parse().unwrap_or(-8.409518),
            center_lng: r.center_lng.to_string().parse().unwrap_or(115.188919),
            default_zoom: r.default_zoom,
        })
        .collect();

    Ok(inertia::render(
        "Map/Explore",
        props! {
            categories,
            regencies,
            initialFilters => filters,
        },
    ))
}
