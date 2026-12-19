use laravel::http::UploadedFile;
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::storage;

use crate::actions::record_activity;
use crate::models::{AdminPolicy, Location, LocationPhoto, User};

#[laravel::input]
#[validate(authorize(AdminPolicy::manage_master_data))]
pub struct UploadLocationPhotoForm {
    #[validate(required, image, max_kilobytes(5120))]
    pub photo: UploadedFile,
    #[validate(max_length(255))]
    pub caption: Option<String>,
}

pub async fn store(
    location: Location,
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<UploadLocationPhotoForm>,
) -> laravel::Result<Redirect> {
    let has_primary = LocationPhoto::query()
        .filter(LocationPhoto::location_id.eq(location.id) & LocationPhoto::is_primary.eq(true))
        .exists()
        .await?;

    let path = form.photo.store("locations").disk("public").await?;

    create!(LocationPhoto {
        location_id: location.id,
        file_path: path.clone(),
        thumbnail_path: path,
        caption: form.caption.clone(),
        is_primary: !has_primary,
        sort_order: 0,
    })
    .await?;

    record_activity(
        user.id,
        "upload_photo",
        "location",
        location.id,
        &format!("Mengunggah foto baru untuk lokasi '{}'", location.name),
        None,
    )
    .await?;

    Ok(Redirect::to(format!("/admin/locations/{}/edit", location.slug))
        .with("status", "Foto lokasi berhasil diunggah."))
}

pub async fn update(
    location: Location,
    photo: LocationPhoto,
    Authenticated(user): Authenticated<User>,
) -> laravel::Result<Redirect> {
    user.authorize(AdminPolicy::manage_master_data, ()).await?;

    if photo.location_id != location.id {
        laravel::abort!(404);
    }

    update!(LocationPhoto::query().filter(LocationPhoto::location_id.eq(location.id)) {
        is_primary: false,
    })
    .await?;

    let mut target = photo;
    update!(target { is_primary: true }).await?;

    record_activity(
        user.id,
        "set_primary_photo",
        "location",
        location.id,
        &format!("Mengubah foto utama lokasi '{}'", location.name),
        None,
    )
    .await?;

    Ok(Redirect::to(format!("/admin/locations/{}/edit", location.slug))
        .with("status", "Foto utama berhasil diperbarui."))
}

pub async fn destroy(
    location: Location,
    photo: LocationPhoto,
    Authenticated(user): Authenticated<User>,
) -> laravel::Result<Redirect> {
    user.authorize(AdminPolicy::manage_master_data, ()).await?;

    if photo.location_id != location.id {
        laravel::abort!(404);
    }

    let file_path = photo.file_path.clone();
    photo.delete().await?;

    let _ = storage::disk("public")?.delete(&file_path).await;

    record_activity(
        user.id,
        "delete_photo",
        "location",
        location.id,
        &format!("Menghapus foto lokasi '{}'", location.name),
        None,
    )
    .await?;

    Ok(Redirect::to(format!("/admin/locations/{}/edit", location.slug))
        .with("status", "Foto lokasi berhasil dihapus."))
}
