use std::str::FromStr;

use laravel::db;
use laravel::model::{create, update};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::str::Uuid;
use laravel::validation::invalid;
use serde_json::Value;

use crate::models::{
    ActivityLog, Location, LocationPhoto, LocationStatus, LocationSubmission, SubmissionStatus,
    User,
};

pub const BALI_LAT_MIN: f64 = -8.95;
pub const BALI_LAT_MAX: f64 = -8.00;
pub const BALI_LNG_MIN: f64 = 114.35;
pub const BALI_LNG_MAX: f64 = 115.80;

pub fn validate_bali_coords(lat_raw: &str, lng_raw: &str) -> laravel::Result<(Decimal, Decimal)> {
    let lat_clean = lat_raw.trim().replace(',', ".");
    let lng_clean = lng_raw.trim().replace(',', ".");

    let lat_f: f64 = match lat_clean.parse() {
        Ok(v) => v,
        Err(_) => invalid!(latitude => "Format latitude tidak valid. Gunakan angka desimal seperti -8.670458."),
    };
    let lng_f: f64 = match lng_clean.parse() {
        Ok(v) => v,
        Err(_) => invalid!(longitude => "Format longitude tidak valid. Gunakan angka desimal seperti 115.212629."),
    };

    if !(BALI_LAT_MIN..=BALI_LAT_MAX).contains(&lat_f) {
        invalid!(latitude => "Koordinat latitude harus berada di wilayah Provinsi Bali (-8.95 s/d -8.00).");
    }
    if !(BALI_LNG_MIN..=BALI_LNG_MAX).contains(&lng_f) {
        invalid!(longitude => "Koordinat longitude harus berada di wilayah Provinsi Bali (114.35 s/d 115.80).");
    }

    let lat = Decimal::from_str(&format!("{lat_f:.7}"))
        .map_err(|_| laravel::Error::msg("Invalid latitude decimal"))?;
    let lng = Decimal::from_str(&format!("{lng_f:.7}"))
        .map_err(|_| laravel::Error::msg("Invalid longitude decimal"))?;

    Ok((lat, lng))
}

pub fn generate_tracking_code(prefix: &str) -> String {
    let token = Uuid::new_v4().simple().to_string();
    let short = &token[..8].to_uppercase();
    format!("{prefix}-{short}")
}

pub fn slugify(value: &str) -> String {
    let mut slug = String::with_capacity(value.len());
    let mut prev_dash = false;

    for ch in value.trim().chars().flat_map(char::to_lowercase) {
        if ch.is_ascii_alphanumeric() {
            slug.push(ch);
            prev_dash = false;
        } else if !prev_dash && !slug.is_empty() {
            slug.push('-');
            prev_dash = true;
        }
    }

    slug.trim_end_matches('-').to_owned()
}

pub async fn unique_location_slug(name: &str, exclude_id: Option<i64>) -> laravel::Result<String> {
    let base = {
        let s = slugify(name);
        if s.is_empty() {
            "lokasi-bali".to_owned()
        } else {
            s
        }
    };

    let mut candidate = base.clone();
    let mut counter = 2_u32;

    loop {
        let mut query = Location::query().filter(Location::slug.eq(&candidate));
        if let Some(id) = exclude_id {
            query = query.filter(Location::id.ne(id));
        }

        if !query.exists().await? {
            return Ok(candidate);
        }

        candidate = format!("{base}-{counter}");
        counter += 1;
    }
}

pub async fn unique_category_slug(name: &str, exclude_id: Option<i64>) -> laravel::Result<String> {
    let base = {
        let s = slugify(name);
        if s.is_empty() {
            "kategori".to_owned()
        } else {
            s
        }
    };

    let mut candidate = base.clone();
    let mut counter = 2_u32;

    loop {
        let mut query =
            crate::models::Category::query().filter(crate::models::Category::slug.eq(&candidate));
        if let Some(id) = exclude_id {
            query = query.filter(crate::models::Category::id.ne(id));
        }

        if !query.exists().await? {
            return Ok(candidate);
        }

        candidate = format!("{base}-{counter}");
        counter += 1;
    }
}

pub async fn unique_regency_slug(name: &str, exclude_id: Option<i64>) -> laravel::Result<String> {
    let base = {
        let s = slugify(name);
        if s.is_empty() {
            "wilayah".to_owned()
        } else {
            s
        }
    };

    let mut candidate = base.clone();
    let mut counter = 2_u32;

    loop {
        let mut query =
            crate::models::Regency::query().filter(crate::models::Regency::slug.eq(&candidate));
        if let Some(id) = exclude_id {
            query = query.filter(crate::models::Regency::id.ne(id));
        }

        if !query.exists().await? {
            return Ok(candidate);
        }

        candidate = format!("{base}-{counter}");
        counter += 1;
    }
}

pub async fn record_activity(
    actor_id: i64,
    action: &str,
    subject_type: &str,
    subject_id: i64,
    summary: &str,
    changes: Option<Value>,
) -> laravel::Result<()> {
    create!(ActivityLog {
        actor_id,
        action,
        subject_type,
        subject_id,
        summary,
        changes,
    })
    .await?;

    Ok(())
}

pub async fn approve_submission(
    admin: &User,
    mut submission: LocationSubmission,
    admin_notes: Option<String>,
) -> laravel::Result<Location> {
    let slug = unique_location_slug(&submission.name, None).await?;
    let admin_id = admin.id;
    let now = laravel::now();

    let location = db::transaction(async |_tx| {
        let location = create!(Location {
            category_id: submission.category_id,
            regency_id: submission.regency_id,
            name: &submission.name,
            slug: &slug,
            description: &submission.description,
            address: &submission.address,
            latitude: submission.latitude,
            longitude: submission.longitude,
            operating_hours: submission.operating_hours.clone(),
            status: LocationStatus::Active,
            is_demo: false,
            created_by: admin_id,
            updated_by: admin_id,
            last_verified_at: now,
            ..
        })
        .await?;

        let photos = submission.staged_photos.0.clone();
        for (idx, path) in photos.into_iter().enumerate() {
            create!(LocationPhoto {
                location_id: location.id,
                file_path: path.clone(),
                thumbnail_path: path,
                is_primary: idx == 0,
                sort_order: idx as i16,
                ..
            })
            .await?;
        }

        update!(submission {
            status: SubmissionStatus::Approved,
            admin_notes: admin_notes.clone(),
            approved_location_id: location.id,
            reviewed_by: admin_id,
            reviewed_at: now,
        })
        .await?;

        record_activity(
            admin_id,
            "approve_submission",
            "submission",
            submission.id,
            &format!(
                "Menyetujui usulan '{}' dan mempublikasikannya sebagai lokasi baru",
                submission.name
            ),
            Some(serde_json::json!({
                "tracking_code": submission.tracking_code,
                "approved_location_id": location.id,
                "admin_notes": admin_notes,
            })),
        )
        .await?;

        Ok(location)
    })
    .await?;

    Ok(location)
}

pub async fn reject_submission(
    admin: &User,
    mut submission: LocationSubmission,
    admin_notes: Option<String>,
) -> laravel::Result<LocationSubmission> {
    let admin_id = admin.id;
    let now = laravel::now();

    db::transaction(async |_tx| {
        update!(submission {
            status: SubmissionStatus::Rejected,
            admin_notes: admin_notes.clone(),
            reviewed_by: admin_id,
            reviewed_at: now,
        })
        .await?;

        record_activity(
            admin_id,
            "reject_submission",
            "submission",
            submission.id,
            &format!("Menolak usulan lokasi '{}'", submission.name),
            Some(serde_json::json!({
                "tracking_code": submission.tracking_code,
                "admin_notes": admin_notes,
            })),
        )
        .await?;

        Ok(())
    })
    .await?;

    Ok(submission)
}
