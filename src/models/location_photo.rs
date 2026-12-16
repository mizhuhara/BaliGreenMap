use laravel::model::{BelongsTo, model};
use laravel::time::Timestamp;

use crate::models::Location;

#[model]
pub struct LocationPhoto {
    pub id: i64,
    pub location_id: i64,
    pub file_path: String,
    pub thumbnail_path: Option<String>,
    pub caption: Option<String>,
    #[default]
    pub is_primary: bool,
    #[default]
    pub sort_order: i16,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub location: BelongsTo<Location>,
}
