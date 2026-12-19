use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use serde::Serialize;

use crate::actions::{record_activity, unique_regency_slug, validate_bali_coords};
use crate::models::{AdminPolicy, AreaType, Location, Regency, User};

#[laravel::input]
#[validate(authorize(AdminPolicy::manage_master_data))]
pub struct RegencyForm {
    #[validate(required, max_length(16))]
    pub code: String,
    #[validate(required, max_length(120))]
    pub name: String,
    #[validate(required)]
    pub area_type: AreaType,
    #[validate(required)]
    pub center_lat: String,
    #[validate(required)]
    pub center_lng: String,
    #[serde(default = "default_zoom")]
    pub default_zoom: i16,
}

fn default_zoom() -> i16 {
    11
}

#[derive(Serialize)]
pub struct AdminRegencyRow {
    pub id: i64,
    pub code: String,
    pub name: String,
    pub area_type: AreaType,
    pub slug: String,
    pub center_lat: String,
    pub center_lng: String,
    pub default_zoom: i16,
    pub locations_count: u64,
    pub updated_at: String,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(AdminPolicy::manage_master_data, ()).await?;

    let raw = Regency::query().order_by(Regency::code.asc()).get().await?;
    let mut regencies = Vec::with_capacity(raw.len());

    for reg in raw {
        let count = Location::query()
            .filter(Location::deleted_at.is_null() & Location::regency_id.eq(reg.id))
            .count()
            .await?;

        regencies.push(AdminRegencyRow {
            id: reg.id,
            code: reg.code,
            name: reg.name,
            area_type: reg.area_type,
            slug: reg.slug,
            center_lat: reg.center_lat.to_string(),
            center_lng: reg.center_lng.to_string(),
            default_zoom: reg.default_zoom,
            locations_count: count,
            updated_at: reg.updated_at.to_string(),
        });
    }

    Ok(inertia::render("Admin/Regencies", props! { regencies }))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<RegencyForm>,
) -> laravel::Result<Redirect> {
    let (center_lat, center_lng) = validate_bali_coords(&form.center_lat, &form.center_lng)?;
    let slug = unique_regency_slug(&form.name, None).await?;

    let regency = create!(Regency {
        code: &form.code,
        name: &form.name,
        area_type: form.area_type,
        slug: &slug,
        center_lat,
        center_lng,
        default_zoom: form.default_zoom,
    })
    .await?;

    record_activity(
        user.id,
        "create",
        "regency",
        regency.id,
        &format!("Menambahkan wilayah '{}'", regency.name),
        None,
    )
    .await?;

    Ok(Redirect::to("/admin/regencies").with("status", "Kabupaten/Kota berhasil ditambahkan."))
}

pub async fn update(
    mut regency: Regency,
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<RegencyForm>,
) -> laravel::Result<Redirect> {
    let (center_lat, center_lng) = validate_bali_coords(&form.center_lat, &form.center_lng)?;
    let slug = unique_regency_slug(&form.name, Some(regency.id)).await?;

    update!(regency {
        code: &form.code,
        name: &form.name,
        area_type: form.area_type,
        slug: &slug,
        center_lat,
        center_lng,
        default_zoom: form.default_zoom,
    })
    .await?;

    record_activity(
        user.id,
        "update",
        "regency",
        regency.id,
        &format!("Memperbarui wilayah '{}'", regency.name),
        None,
    )
    .await?;

    Ok(Redirect::to("/admin/regencies").with("status", "Data Kabupaten/Kota berhasil diperbarui."))
}

pub async fn destroy(
    regency: Regency,
    Authenticated(user): Authenticated<User>,
) -> laravel::Result<Redirect> {
    user.authorize(AdminPolicy::manage_master_data, ()).await?;

    let used_count = Location::query()
        .filter(Location::regency_id.eq(regency.id))
        .count()
        .await?;

    if used_count > 0 {
        return Ok(Redirect::to("/admin/regencies").with(
            "status",
            format!(
                "Wilayah '{}' tidak dapat dihapus karena masih memiliki {} lokasi terdaftar.",
                regency.name, used_count
            ),
        ));
    }

    let id = regency.id;
    let name = regency.name.clone();
    regency.delete().await?;

    record_activity(
        user.id,
        "delete",
        "regency",
        id,
        &format!("Menghapus wilayah '{name}'"),
        None,
    )
    .await?;

    Ok(Redirect::to("/admin/regencies").with("status", "Data Kabupaten/Kota berhasil dihapus."))
}
