use laravel::auth::policy;
use laravel::model::{Faker, HasMany, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::{Location, User};

#[model(route_key = "slug")]
pub struct Category {
    pub id: i64,
    pub name: String,
    pub slug: String,
    pub description: Option<String>,
    pub icon_name: String,
    pub marker_color: String,
    #[default]
    pub sort_order: i16,
    #[default]
    pub is_active: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[has_many]
    pub locations: HasMany<Location>,
}

pub struct CategoryPolicy;

#[policy]
impl CategoryPolicy {
    pub fn manage(user: &User) -> bool {
        user.is_admin()
    }
}

#[factory(Category)]
pub struct CategoryFactory;

impl CategoryFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Category> {
        let suffix = fake.unique().number(100..=9999);
        let name = format!("Kategori Uji {suffix}");
        let slug = format!("kategori-uji-{suffix}");

        create!(Category {
            name,
            slug,
            description: "Kategori fasilitas ramah lingkungan untuk pengujian.",
            icon_name: "recycle",
            marker_color: "#2D6A4F",
            sort_order: 1,
            is_active: true,
        })
    }
}
