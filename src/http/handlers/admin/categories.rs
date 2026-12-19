use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use serde::Serialize;

use crate::actions::{record_activity, unique_category_slug};
use crate::models::{AdminPolicy, Category, Location, User};

#[laravel::input]
#[validate(authorize(AdminPolicy::manage_master_data))]
pub struct CategoryForm {
    #[validate(required, max_length(120))]
    pub name: String,
    #[validate(max_length(1000))]
    pub description: Option<String>,
    #[validate(required, max_length(64))]
    pub icon_name: String,
    #[validate(required, max_length(16))]
    pub marker_color: String,
    #[serde(default)]
    pub sort_order: i16,
    #[serde(default = "default_true")]
    pub is_active: bool,
}

fn default_true() -> bool {
    true
}

#[derive(Serialize)]
pub struct AdminCategoryRow {
    pub id: i64,
    pub name: String,
    pub slug: String,
    pub description: Option<String>,
    pub icon_name: String,
    pub marker_color: String,
    pub sort_order: i16,
    pub is_active: bool,
    pub locations_count: u64,
    pub updated_at: String,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(AdminPolicy::manage_master_data, ()).await?;

    let raw = Category::query()
        .order_by(Category::sort_order.asc())
        .order_by(Category::name.asc())
        .get()
        .await?;

    let mut categories = Vec::with_capacity(raw.len());
    for cat in raw {
        let count = Location::query()
            .filter(Location::deleted_at.is_null() & Location::category_id.eq(cat.id))
            .count()
            .await?;

        categories.push(AdminCategoryRow {
            id: cat.id,
            name: cat.name,
            slug: cat.slug,
            description: cat.description,
            icon_name: cat.icon_name,
            marker_color: cat.marker_color,
            sort_order: cat.sort_order,
            is_active: cat.is_active,
            locations_count: count,
            updated_at: cat.updated_at.to_string(),
        });
    }

    Ok(inertia::render("Admin/Categories", props! { categories }))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<CategoryForm>,
) -> laravel::Result<Redirect> {
    let slug = unique_category_slug(&form.name, None).await?;

    let category = create!(Category {
        name: &form.name,
        slug: &slug,
        description: form.description.clone(),
        icon_name: &form.icon_name,
        marker_color: &form.marker_color,
        sort_order: form.sort_order,
        is_active: form.is_active,
    })
    .await?;

    record_activity(
        user.id,
        "create",
        "category",
        category.id,
        &format!("Menambahkan kategori '{}'", category.name),
        None,
    )
    .await?;

    Ok(Redirect::to("/admin/categories").with("status", "Kategori baru berhasil ditambahkan."))
}

pub async fn update(
    mut category: Category,
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<CategoryForm>,
) -> laravel::Result<Redirect> {
    let slug = unique_category_slug(&form.name, Some(category.id)).await?;

    update!(category {
        name: &form.name,
        slug: &slug,
        description: form.description.clone(),
        icon_name: &form.icon_name,
        marker_color: &form.marker_color,
        sort_order: form.sort_order,
        is_active: form.is_active,
    })
    .await?;

    record_activity(
        user.id,
        "update",
        "category",
        category.id,
        &format!("Memperbarui kategori '{}'", category.name),
        None,
    )
    .await?;

    Ok(Redirect::to("/admin/categories").with("status", "Kategori berhasil diperbarui."))
}

pub async fn destroy(
    category: Category,
    Authenticated(user): Authenticated<User>,
) -> laravel::Result<Redirect> {
    user.authorize(AdminPolicy::manage_master_data, ()).await?;

    let used_count = Location::query()
        .filter(Location::category_id.eq(category.id))
        .count()
        .await?;

    if used_count > 0 {
        return Ok(Redirect::to("/admin/categories").with(
            "status",
            format!(
                "Kategori '{}' tidak dapat dihapus karena masih digunakan oleh {} lokasi.",
                category.name, used_count
            ),
        ));
    }

    let id = category.id;
    let name = category.name.clone();
    category.delete().await?;

    record_activity(
        user.id,
        "delete",
        "category",
        id,
        &format!("Menghapus kategori '{name}'"),
        None,
    )
    .await?;

    Ok(Redirect::to("/admin/categories").with("status", "Kategori berhasil dihapus."))
}
