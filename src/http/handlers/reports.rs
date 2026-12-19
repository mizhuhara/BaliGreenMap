use laravel::auth::Auth;
use laravel::http::UploadedFile;
use laravel::model::create;
use laravel::prelude::*;

use crate::actions::generate_tracking_code;
use crate::models::{Location, LocationReport, ReportStatus, ReportType, User};

#[laravel::input]
#[validate(anyone)]
pub struct StoreReportForm {
    #[validate(max_length(150))]
    pub reporter_name: Option<String>,
    #[validate(max_length(190))]
    pub reporter_contact: Option<String>,
    #[validate(required)]
    pub report_type: ReportType,
    #[validate(required, max_length(2000))]
    pub description: String,
    #[validate(image, max_kilobytes(5120))]
    pub evidence_photo: Option<UploadedFile>,
}

pub async fn store(
    location: Location,
    auth: Auth<User>,
    Valid(form): Valid<StoreReportForm>,
) -> laravel::Result<Redirect> {
    if location.deleted_at.is_some() {
        laravel::abort!(404);
    }

    let user = auth.user().await?;
    let tracking_code = generate_tracking_code("RPT");

    let evidence_photo_path = match form.evidence_photo {
        Some(file) => Some(file.store("reports").disk("public").await?),
        None => None,
    };

    create!(LocationReport {
        tracking_code: &tracking_code,
        location_id: location.id,
        reporter_user_id: user.as_ref().map(|u| u.id),
        reporter_name: form
            .reporter_name
            .clone()
            .or_else(|| user.as_ref().map(|u| u.name.clone())),
        reporter_contact: form
            .reporter_contact
            .clone()
            .or_else(|| user.as_ref().map(|u| u.email.clone())),
        report_type: form.report_type,
        description: &form.description,
        evidence_photo_path,
        status: ReportStatus::Pending,
        ..
    })
    .await?;

    Ok(Redirect::to(format!("/track?code={tracking_code}")).with(
        "status",
        format!(
            "Laporan Anda telah diterima. Gunakan Kode Lacak {tracking_code} untuk memantau tindak lanjut administrator."
        ),
    ))
}
