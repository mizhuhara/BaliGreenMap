use laravel::auth::Auth;
use laravel::http::UploadedFile;
use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::prelude::*;
use serde::Serialize;

use crate::actions::{generate_tracking_code, validate_bali_coords};
use crate::models::{
    Category, LocationReport, LocationSubmission, Regency, ReportStatus, ReportType,
    SubmissionStatus, User,
};

#[laravel::input]
#[validate(anyone)]
pub struct StoreSubmissionForm {
    #[validate(required, max_length(150))]
    pub submitter_name: String,
    #[validate(email, max_length(190))]
    pub submitter_email: Option<String>,
    #[validate(max_length(40))]
    pub submitter_phone: Option<String>,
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
    #[validate(max_length(2000))]
    pub additional_notes: Option<String>,
    #[validate(image, max_kilobytes(5120))]
    pub photo: Option<UploadedFile>,
}

#[laravel::query]
pub struct TrackQuery {
    pub code: Option<String>,
}

#[derive(Serialize)]
pub struct OptionItem {
    pub id: i64,
    pub name: String,
    pub slug: String,
    pub extra: Option<String>,
}

#[derive(Serialize)]
pub struct TrackedSubmission {
    pub kind: &'static str,
    pub tracking_code: String,
    pub name: String,
    pub category_name: String,
    pub regency_name: String,
    pub status: SubmissionStatus,
    pub admin_notes: Option<String>,
    pub approved_location_slug: Option<String>,
    pub created_at: String,
    pub reviewed_at: Option<String>,
}

#[derive(Serialize)]
pub struct TrackedReport {
    pub kind: &'static str,
    pub tracking_code: String,
    pub location_name: String,
    pub location_slug: Option<String>,
    pub report_type: ReportType,
    pub status: ReportStatus,
    pub admin_notes: Option<String>,
    pub created_at: String,
    pub handled_at: Option<String>,
}

pub async fn create(auth: Auth<User>) -> laravel::Result<Page> {
    let user = auth.user().await?;
    let categories: Vec<OptionItem> = Category::query()
        .filter(Category::is_active.eq(true))
        .order_by(Category::sort_order.asc())
        .order_by(Category::name.asc())
        .get()
        .await?
        .into_iter()
        .map(|c| OptionItem {
            id: c.id,
            name: c.name,
            slug: c.slug,
            extra: Some(c.marker_color),
        })
        .collect();

    let regencies: Vec<OptionItem> = Regency::query()
        .order_by(Regency::name.asc())
        .get()
        .await?
        .into_iter()
        .map(|r| OptionItem {
            id: r.id,
            name: r.name,
            slug: r.slug,
            extra: Some(format!("{},{}", r.center_lat, r.center_lng)),
        })
        .collect();

    let prefill_name = user.as_ref().map(|u| u.name.clone()).unwrap_or_default();
    let prefill_email = user.as_ref().map(|u| u.email.clone()).unwrap_or_default();

    Ok(inertia::render(
        "Contribute/Create",
        props! {
            categories,
            regencies,
            prefillName => prefill_name,
            prefillEmail => prefill_email,
        },
    ))
}

pub async fn store(
    auth: Auth<User>,
    Valid(form): Valid<StoreSubmissionForm>,
) -> laravel::Result<Redirect> {
    let (latitude, longitude) = validate_bali_coords(&form.latitude, &form.longitude)?;
    let user = auth.user().await?;
    let tracking_code = generate_tracking_code("BGM");

    let mut staged_photos: Vec<String> = Vec::new();
    if let Some(photo) = form.photo {
        let path = photo.store("submissions").disk("public").await?;
        staged_photos.push(path);
    }

    create!(LocationSubmission {
        tracking_code: &tracking_code,
        submitter_user_id: user.as_ref().map(|u| u.id),
        submitter_name: &form.submitter_name,
        submitter_email: form.submitter_email.clone(),
        submitter_phone: form.submitter_phone.clone(),
        category_id: form.category_id,
        regency_id: form.regency_id,
        name: &form.name,
        description: &form.description,
        address: &form.address,
        latitude,
        longitude,
        operating_hours: form.operating_hours.clone(),
        additional_notes: form.additional_notes.clone(),
        staged_photos,
        status: SubmissionStatus::Pending,
        ..
    })
    .await?;

    Ok(Redirect::to(format!("/track?code={tracking_code}")).with(
        "status",
        format!(
            "Usulan lokasi berhasil dikirim! Simpan Kode Lacak Anda: {tracking_code} untuk memantau proses verifikasi."
        ),
    ))
}

pub async fn track(Query(query): Query<TrackQuery>) -> laravel::Result<Page> {
    let code = query
        .code
        .map(|c| c.trim().to_uppercase())
        .filter(|c| !c.is_empty());

    let mut submission_result: Option<TrackedSubmission> = None;
    let mut report_result: Option<TrackedReport> = None;

    if let Some(ref tracking_code) = code {
        if let Some(sub) = LocationSubmission::query()
            .filter(LocationSubmission::tracking_code.eq(tracking_code))
            .with((
                LocationSubmission::category,
                LocationSubmission::regency,
                LocationSubmission::approved_location,
            ))
            .first()
            .await?
        {
            submission_result = Some(TrackedSubmission {
                kind: "submission",
                tracking_code: sub.tracking_code,
                name: sub.name,
                category_name: sub
                    .category
                    .as_loaded()
                    .map(|c| c.name.clone())
                    .unwrap_or_default(),
                regency_name: sub
                    .regency
                    .as_loaded()
                    .map(|r| r.name.clone())
                    .unwrap_or_default(),
                status: sub.status,
                admin_notes: sub.admin_notes,
                approved_location_slug: sub
                    .approved_location
                    .as_loaded()
                    .and_then(|o| o.as_ref().map(|l| l.slug.clone())),
                created_at: sub.created_at.to_string(),
                reviewed_at: sub.reviewed_at.map(|t| t.to_string()),
            });
        } else if let Some(rep) = LocationReport::query()
            .filter(LocationReport::tracking_code.eq(tracking_code))
            .with(LocationReport::location)
            .first()
            .await?
        {
            report_result = Some(TrackedReport {
                kind: "report",
                tracking_code: rep.tracking_code,
                location_name: rep
                    .location
                    .as_loaded()
                    .map(|l| l.name.clone())
                    .unwrap_or_default(),
                location_slug: rep.location.as_loaded().map(|l| l.slug.clone()),
                report_type: rep.report_type,
                status: rep.status,
                admin_notes: rep.admin_notes,
                created_at: rep.created_at.to_string(),
                handled_at: rep.handled_at.map(|t| t.to_string()),
            });
        }
    }

    Ok(inertia::render(
        "Contribute/Track",
        props! {
            code,
            submission => submission_result,
            report => report_result,
        },
    ))
}
