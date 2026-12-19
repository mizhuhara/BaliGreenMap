use laravel::prelude::*;
use serde::Serialize;

use crate::models::{Category, Location, LocationStatus, Regency};

#[laravel::query]
pub struct GeoQuery {
    pub q: Option<String>,
    pub category: Option<String>,
    pub regency: Option<String>,
}

#[derive(Serialize)]
pub struct GeoFeatureCollection {
    #[serde(rename = "type")]
    pub kind: &'static str,
    pub total: usize,
    pub features: Vec<GeoFeature>,
}

#[derive(Serialize)]
pub struct GeoFeature {
    #[serde(rename = "type")]
    pub kind: &'static str,
    pub geometry: GeoPoint,
    pub properties: GeoProperties,
}

#[derive(Serialize)]
pub struct GeoPoint {
    #[serde(rename = "type")]
    pub kind: &'static str,
    pub coordinates: [f64; 2],
}

#[derive(Serialize)]
pub struct GeoProperties {
    pub id: i64,
    pub name: String,
    pub slug: String,
    pub address: String,
    pub operating_hours: Option<String>,
    pub status: LocationStatus,
    pub is_demo: bool,
    pub category_id: i64,
    pub category_name: String,
    pub category_slug: String,
    pub icon_name: String,
    pub marker_color: String,
    pub regency_id: i64,
    pub regency_name: String,
    pub regency_slug: String,
    pub thumbnail_url: Option<String>,
}

pub async fn geojson(
    Query(filters): Query<GeoQuery>,
) -> laravel::Result<Json<GeoFeatureCollection>> {
    let mut query = Location::query()
        .filter(Location::deleted_at.is_null() & Location::status.eq(LocationStatus::Active))
        .with((Location::category, Location::regency, Location::photos));

    if let Some(ref cat_slug) = filters.category
        && !cat_slug.trim().is_empty()
        && let Some(cat) = Category::query()
            .filter(Category::slug.eq(cat_slug.trim()))
            .first()
            .await?
    {
        query = query.filter(Location::category_id.eq(cat.id));
    } else if let Some(ref cat_slug) = filters.category
        && !cat_slug.trim().is_empty()
    {
        return Ok(Json(GeoFeatureCollection {
            kind: "FeatureCollection",
            total: 0,
            features: Vec::new(),
        }));
    }

    if let Some(ref reg_slug) = filters.regency
        && !reg_slug.trim().is_empty()
        && let Some(reg) = Regency::query()
            .filter(Regency::slug.eq(reg_slug.trim()))
            .first()
            .await?
    {
        query = query.filter(Location::regency_id.eq(reg.id));
    } else if let Some(ref reg_slug) = filters.regency
        && !reg_slug.trim().is_empty()
    {
        return Ok(Json(GeoFeatureCollection {
            kind: "FeatureCollection",
            total: 0,
            features: Vec::new(),
        }));
    }

    let search = filters
        .q
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(str::to_lowercase);

    let rows = query
        .order_by(Location::name.asc())
        .order_by(Location::id.asc())
        .get()
        .await?;

    let features: Vec<GeoFeature> = rows
        .into_iter()
        .filter(|loc| match &search {
            None => true,
            Some(term) => {
                loc.name.to_lowercase().contains(term)
                    || loc.address.to_lowercase().contains(term)
                    || loc.description.to_lowercase().contains(term)
            }
        })
        .map(|loc| {
            let lat: f64 = loc.latitude.to_string().parse().unwrap_or(-8.670458);
            let lng: f64 = loc.longitude.to_string().parse().unwrap_or(115.212629);
            let (category_name, category_slug, icon_name, marker_color) =
                match loc.category.as_loaded() {
                    Some(c) => (
                        c.name.clone(),
                        c.slug.clone(),
                        c.icon_name.clone(),
                        c.marker_color.clone(),
                    ),
                    None => (
                        String::new(),
                        String::new(),
                        "leaf".to_owned(),
                        "#2D6A4F".to_owned(),
                    ),
                };
            let (regency_name, regency_slug) = match loc.regency.as_loaded() {
                Some(r) => (r.name.clone(), r.slug.clone()),
                None => (String::new(), String::new()),
            };
            let thumbnail_url = loc.photos.as_loaded().and_then(|photos| {
                photos
                    .iter()
                    .find(|p| p.is_primary)
                    .or_else(|| photos.first())
                    .map(|p| {
                        format!(
                            "/storage/{}",
                            p.thumbnail_path.as_deref().unwrap_or(&p.file_path)
                        )
                    })
            });

            GeoFeature {
                kind: "Feature",
                geometry: GeoPoint {
                    kind: "Point",
                    coordinates: [lng, lat],
                },
                properties: GeoProperties {
                    id: loc.id,
                    name: loc.name,
                    slug: loc.slug,
                    address: loc.address,
                    operating_hours: loc.operating_hours,
                    status: loc.status,
                    is_demo: loc.is_demo,
                    category_id: loc.category_id,
                    category_name,
                    category_slug,
                    icon_name,
                    marker_color,
                    regency_id: loc.regency_id,
                    regency_name,
                    regency_slug,
                    thumbnail_url,
                },
            }
        })
        .collect();

    Ok(Json(GeoFeatureCollection {
        kind: "FeatureCollection",
        total: features.len(),
        features,
    }))
}
