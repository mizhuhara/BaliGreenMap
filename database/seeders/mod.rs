mod categories;
mod demo_locations;
mod regencies;
mod users;

use laravel::db::seeder;

pub use categories::categories;
pub use demo_locations::demo_locations;
pub use regencies::regencies;
pub use users::users;

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    regencies().await?;
    categories().await?;
    users().await?;
    demo_locations().await?;

    Ok(())
}
