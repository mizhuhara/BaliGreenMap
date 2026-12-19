use laravel::http::UploadedFile;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use serde::Serialize;

use crate::actions::{record_activity, unique_location_slug, validate_bali_coords};
use crate::models::{AdminPolicy, Category, Location, LocationPhoto, LocationStatus, Regency, User};

#[laravel::query]
pub struct LocationFilters {
    pub q: Option<String>,
    pub category_id: Option<i64>,
    pub regency_id: Option<i64>,
    pub status: Option<String>,
}

#[laravel::input]
#[validate(authorize(AdminPolicy::manage_master_data))]
pub struct LocationForm {
    #[validate(required, exists(Category::id))]
    pub category_id: i64,
    #[validate(required, exists(Regency::id))]
    pub regency_id: i64,
    #[validate(required, max_length(200))]
    pub name: String,
    #[validate(required, max_length(3000))]
    pub description: String,
    #[validate(required, max_length(1000))]
    pub address: String,
    #[validate(required)]
    pub latitude: String,
    #[validate(required)]
    pub longitude: String,
    #[validate(max_length(500))]
    pub operating_hours: Option<String>,
    #[validate(max_length(255))]
    pub contact_info: Option<String>,
    #[validate(required)]
    pub status: LocationStatus,
    #[serde(default)]
    pub is_demo: bool,
    #[validate(image, max_kilobytes(5120))]
    pub photo: Option<UploadedFile>,
}

#[derive(Serialize)]
pub struct AdminLocationRow {
    pub id: i64,
    pub name: String,
    pub slug: String,
    pub address: String,
    pub latitude: String,
    pub longitude: String,
    pub category_name: String,
    pub marker_color: String,
    pub regency_name: String,
    pub status: LocationStatus,
    pub is_demo: bool,
    pub photos_count: usize,
    pub updated_at: String,
}

#[derive(Serialize)]
pub struct SelectOption {
    pub id: i64,
    pub name: String,
}

#[derive(Serialize)]
pub struct AdminLocationDetail {
    pub id: i64,
    pub category_id: i64,
    pub regency_id: i64,
    pub name: String,
    pub slug: String,
    pub description: String,
    pub address: String,
    pub latitude: String,
    pub longitude: String,
    pub operating_hours: Option<String>,
    pub contact_info: Option<String>,
    pub status: LocationStatus,
    pub is_demo: bool,
    pub photos: Vec<AdminPhotoItem>,
}

#[derive(Serialize)]
pub struct AdminPhotoItem {
    pub id: i64,
    pub url: String,
    pub caption: Option<String>,
    pub is_primary: bool,
}

pub async fn index(
    Authenticated(user): Authenticated<User>,
    Query(filters): Query<LocationFilters>,
) -> laravel::Result<Page> {
    user.authorize(AdminPolicy::manage_master_data, ()).await?;

    let mut query = Location::query()
        .filter(Location::deleted_at.is_null())
        .with((Location::category, Location::regency, Location::photos));

    if let Some(cat_id) = filters.category_id {
        query = query.filter(Location::category_id.eq(cat_id));
    }
    if let Some(reg_id) = filters.regency_id {
        query = query.filter(Location::regency_id.eq(reg_id));
    }
    if let Some(ref status_str) = filters.status {
        match status_str.as_str() {
            "active" => query = query.filter(Location::status.eq(LocationStatus::Active)),
            "inactive" => query = query.filter(Location::status.eq(LocationStatus::Inactive)),
            "temporarily_closed" => {
                query = query.filter(Location::status.eq(LocationStatus::TemporarilyClosed));
            }
            _ => {}
        }
    }
    if let Some(ref q) = filters.q
        && !q.trim().is_empty()
    {
        let pattern = format!("%{}%", q.trim());
        query = query.filter(Location::name.ilike(&pattern) | Location::address.ilike(&pattern));
    }

    let locations = query
        .order_by(Location::updated_at.desc())
        .order_by(Location::id.desc())
        .paginate(15)
        .await?
        .appends(&filters)
        .map(|l| AdminLocationRow {
            id: l.id,
            name: l.name,
            slug: l.slug,
            address: l.address,
            latitude: l.latitude.to_string(),
            longitude: l.longitude.to_string(),
            category_name: l
                .category
                .as_loaded()
                .map(|c| c.name.clone())
                .unwrap_or_default(),
            marker_color: l
                .category
                .as_loaded()
                .map(|c| c.marker_color.clone())
                .unwrap_or_else(|| "#2D6A4F".to_owned()),
            regency_name: l
                .regency
                .as_loaded()
                .map(|r| r.name.clone())
                .unwrap_or_default(),
            status: l.status,
            is_demo: l.is_demo,
            photos_count: l.photos.as_loaded().map(|p| p.len()).unwrap_or(0),
            updated_at: l.updated_at.to_string(),
        });

    let categories: Vec<SelectOption> = Category::query()
        .order_by(Category::sort_order.asc())
        .order_by(Category::name.asc())
        .get()
        .await?
        .into_iter()
        .map(|c| SelectOption {
            id: c.id,
            name: c.name,
        })
        .collect();

    let regencies: Vec<SelectOption> = Regency::query()
        .order_by(Regency::name.asc())
        .get()
        .await?
        .into_iter()
        .map(|r| SelectOption {
            id: r.id,
            name: r.name,
        })
        .collect();

    Ok(inertia::render(
        "Admin/Locations/Index",
        props! {
            locations,
            categories,
            regencies,
            filters,
        },
    ))
}

pub async fn create(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(AdminPolicy::manage_master_data, ()).await?;

    let (categories, regencies) = load_options().await?;

    Ok(inertia::render(
        "Admin/Locations/Form",
        props! {
            location => Option::<AdminLocationDetail>::None,
            categories,
            regencies,
        },
    ))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<LocationForm>,
) -> laravel::Result<Redirect> {
    let (latitude, longitude) = validate_bali_coords(&form.latitude, &form.longitude)?;
    let slug = unique_location_slug(&form.name, None).await?;
    let now = laravel::now();

    let location = create!(Location {
        category_id: form.category_id,
        regency_id: form.regency_id,
        name: &form.name,
        slug: &slug,
        description: &form.description,
        address: &form.address,
        latitude,
        longitude,
        operating_hours: form.operating_hours.clone(),
        contact_info: form.contact_info.clone(),
        status: form.status,
        is_demo: form.is_demo,
        created_by: user.id,
        updated_by: user.id,
        last_verified_at: now,
        ..
    })
    .await?;

    if let Some(photo) = form.photo {
        let path = photo.store("locations").disk("public").await?;
        create!(LocationPhoto {
            location_id: location.id,
            file_path: path.clone(),
            thumbnail_path: path,
            is_primary: true,
            sort_order: 0,
            ..
        })
        .await?;
    }

    record_activity(
        user.id,
        "create",
        "location",
        location.id,
        &format!("Menambahkan lokasi '{}'", location.name),
        None,
    )
    .await?;

    Ok(Redirect::to("/admin/locations").with("status", "Lokasi berhasil ditambahkan."))
}

pub async fn edit(
    location: Location,
    Authenticated(user): Authenticated<User>,
) -> laravel::Result<Page> {
    user.authorize(AdminPolicy::manage_master_data, ()).await?;

    let loc = Location::query()
        .with(Location::photos)
        .find_or_fail(location.id)
        .await?;

    let (categories, regencies) = load_options().await?;

    let photos: Vec<AdminPhotoItem> = loc
        .photos
        .as_loaded()
        .map(|items| {
            let mut sorted = items.to_vec();
            sorted.sort_by_key(|p| (!p.is_primary, p.sort_order, p.id));
            sorted
                .into_iter()
                .map(|p| AdminPhotoItem {
                    id: p.id,
                    url: format!("/storage/{}", p.file_path),
                    caption: p.caption,
                    is_primary: p.is_primary,
                })
                .collect()
        })
        .unwrap_or_default();

    let detail = AdminLocationDetail {
        id: loc.id,
        category_id: loc.category_id,
        regency_id: loc.regency_id,
        name: loc.name,
        slug: loc.slug,
        description: loc.description,
        address: loc.address,
        latitude: loc.latitude.to_string(),
        longitude: loc.longitude.to_string(),
        operating_hours: loc.operating_hours,
        contact_info: loc.contact_info,
        status: loc.status,
        is_demo: loc.is_demo,
        photos,
    };

    Ok(inertia::render(
        "Admin/Locations/Form",
        props! {
            location => Some(detail),
            categories,
            regencies,
        },
    ))
}

pub async fn update(
    mut location: Location,
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<LocationForm>,
) -> laravel::Result<Redirect> {
    let (latitude, longitude) = validate_bali_coords(&form.latitude, &form.longitude)?;
    let slug = unique_location_slug(&form.name, Some(location.id)).await?;

    update!(location {
        category_id: form.category_id,
        regency_id: form.regency_id,
        name: &form.name,
        slug: &slug,
        description: &form.description,
        address: &form.address,
        latitude,
        longitude,
        operating_hours: form.operating_hours.clone(),
        contact_info: form.contact_info.clone(),
        status: form.status,
        is_demo: form.is_demo,
        updated_by: user.id,
    })
    .await?;

    if let Some(photo) = form.photo {
        let has_primary = LocationPhoto::query()
            .filter(LocationPhoto::location_id.eq(location.id) & LocationPhoto::is_primary.eq(true))
            .exists()
            .await?;
        let path = photo.store("locations").disk("public").await?;
        create!(LocationPhoto {
            location_id: location.id,
            file_path: path.clone(),
            thumbnail_path: path,
            is_primary: !has_primary,
            sort_order: 0,
            ..
        })
        .await?;
    }

    record_activity(
        user.id,
        "update",
        "location",
        location.id,
        &format!("Memperbarui lokasi '{}'", location.name),
        None,
    )
    .await?;

    Ok(Redirect::to(format!("/admin/locations/{}/edit", location.slug))
        .with("status", "Informasi lokasi berhasil diperbarui."))
}

pub async fn destroy(
    mut location: Location,
    Authenticated(user): Authenticated<User>,
) -> laravel::Result<Redirect> {
    user.authorize(AdminPolicy::manage_master_data, ()).await?;

    let id = location.id;
    let name = location.name.clone();
    update!(location {
        deleted_at: laravel::now(),
        updated_by: user.id,
    })
    .await?;

    record_activity(
        user.id,
        "delete",
        "location",
        id,
        &format!("Menghapus (soft-delete) lokasi '{name}'"),
        None,
    )
    .await?;

    Ok(Redirect::to("/admin/locations").with("status", "Lokasi berhasil dihapus."))
}

async fn load_options() -> laravel::Result<(Vec<SelectOption>, Vec<SelectOption>)> {
    let categories = Category::query()
        .order_by(Category::sort_order.asc())
        .order_by(Category::name.asc())
        .get()
        .await?
        .into_iter()
        .map(|c| SelectOption {
            id: c.id,
            name: c.name,
        })
        .collect();

    let regencies = Regency::query()
        .order_by(Regency::name.asc())
        .get()
        .await?
        .into_iter()
        .map(|r| SelectOption {
            id: r.id,
            name: r.name,
        })
        .collect();

    Ok((categories, regencies))
}
