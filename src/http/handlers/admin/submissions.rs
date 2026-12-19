use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde::Serialize;

use crate::actions::{approve_submission, reject_submission};
use crate::models::{AdminPolicy, LocationSubmission, SubmissionStatus, User};

#[laravel::query]
pub struct SubmissionFilters {
    pub status: Option<String>,
}

#[laravel::input]
#[validate(authorize(AdminPolicy::moderate_contributions))]
pub struct ReviewSubmissionForm {
    #[validate(required)]
    pub decision: String,
    #[validate(max_length(1500))]
    pub admin_notes: Option<String>,
}

#[derive(Serialize)]
pub struct AdminSubmissionRow {
    pub id: i64,
    pub tracking_code: String,
    pub submitter_name: String,
    pub submitter_email: Option<String>,
    pub name: String,
    pub address: String,
    pub latitude: String,
    pub longitude: String,
    pub category_name: String,
    pub regency_name: String,
    pub status: SubmissionStatus,
    pub admin_notes: Option<String>,
    pub created_at: String,
    pub reviewed_at: Option<String>,
}

#[derive(Serialize)]
pub struct AdminSubmissionDetail {
    pub id: i64,
    pub tracking_code: String,
    pub submitter_name: String,
    pub submitter_email: Option<String>,
    pub submitter_phone: Option<String>,
    pub name: String,
    pub description: String,
    pub address: String,
    pub latitude: String,
    pub longitude: String,
    pub operating_hours: Option<String>,
    pub additional_notes: Option<String>,
    pub photo_urls: Vec<String>,
    pub category_name: String,
    pub regency_name: String,
    pub status: SubmissionStatus,
    pub admin_notes: Option<String>,
    pub approved_location_slug: Option<String>,
    pub created_at: String,
    pub reviewed_at: Option<String>,
}

pub async fn index(
    Authenticated(user): Authenticated<User>,
    Query(filters): Query<SubmissionFilters>,
) -> laravel::Result<Page> {
    user.authorize(AdminPolicy::moderate_contributions, ()).await?;

    let mut query = LocationSubmission::query()
        .with((LocationSubmission::category, LocationSubmission::regency));

    if let Some(ref st) = filters.status {
        match st.as_str() {
            "pending" => query = query.filter(LocationSubmission::status.eq(SubmissionStatus::Pending)),
            "approved" => {
                query = query.filter(LocationSubmission::status.eq(SubmissionStatus::Approved));
            }
            "rejected" => {
                query = query.filter(LocationSubmission::status.eq(SubmissionStatus::Rejected));
            }
            _ => {}
        }
    }

    let submissions = query
        .order_by(LocationSubmission::created_at.desc())
        .order_by(LocationSubmission::id.desc())
        .paginate(15)
        .await?
        .appends(&filters)
        .map(|s| AdminSubmissionRow {
            id: s.id,
            tracking_code: s.tracking_code,
            submitter_name: s.submitter_name,
            submitter_email: s.submitter_email,
            name: s.name,
            address: s.address,
            latitude: s.latitude.to_string(),
            longitude: s.longitude.to_string(),
            category_name: s
                .category
                .as_loaded()
                .map(|c| c.name.clone())
                .unwrap_or_default(),
            regency_name: s
                .regency
                .as_loaded()
                .map(|r| r.name.clone())
                .unwrap_or_default(),
            status: s.status,
            admin_notes: s.admin_notes,
            created_at: s.created_at.to_string(),
            reviewed_at: s.reviewed_at.map(|t| t.to_string()),
        });

    Ok(inertia::render(
        "Admin/Submissions/Index",
        props! { submissions, filters },
    ))
}

pub async fn show(
    submission: LocationSubmission,
    Authenticated(user): Authenticated<User>,
) -> laravel::Result<Page> {
    user.authorize(AdminPolicy::moderate_contributions, ()).await?;

    let sub = LocationSubmission::query()
        .with((
            LocationSubmission::category,
            LocationSubmission::regency,
            LocationSubmission::approved_location,
        ))
        .find_or_fail(submission.id)
        .await?;

    let detail = AdminSubmissionDetail {
        id: sub.id,
        tracking_code: sub.tracking_code,
        submitter_name: sub.submitter_name,
        submitter_email: sub.submitter_email,
        submitter_phone: sub.submitter_phone,
        name: sub.name,
        description: sub.description,
        address: sub.address,
        latitude: sub.latitude.to_string(),
        longitude: sub.longitude.to_string(),
        operating_hours: sub.operating_hours,
        additional_notes: sub.additional_notes,
        photo_urls: sub
            .staged_photos
            .0
            .into_iter()
            .map(|p| format!("/storage/{p}"))
            .collect(),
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
    };

    Ok(inertia::render(
        "Admin/Submissions/Show",
        props! { submission => detail },
    ))
}

pub async fn update(
    submission: LocationSubmission,
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<ReviewSubmissionForm>,
) -> laravel::Result<Redirect> {
    if submission.status != SubmissionStatus::Pending {
        return Ok(Redirect::to(format!("/admin/submissions/{}", submission.id))
            .with("status", "Usulan ini sudah diverifikasi sebelumnya."));
    }

    match form.decision.as_str() {
        "approve" => {
            let location = approve_submission(&user, submission, form.admin_notes).await?;
            Ok(Redirect::to(format!("/admin/locations/{}/edit", location.slug)).with(
                "status",
                "Usulan disetujui dan telah dipublikasikan ke peta Bali Green Map.",
            ))
        }
        "reject" => {
            let id = submission.id;
            reject_submission(&user, submission, form.admin_notes).await?;
            Ok(Redirect::to(format!("/admin/submissions/{id}"))
                .with("status", "Usulan lokasi telah ditolak."))
        }
        _ => {
            laravel::validation::invalid!(decision => "Keputusan verifikasi tidak valid.");
        }
    }
}
