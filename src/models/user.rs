use laravel::auth::{Authenticatable, RememberToken, policy};
use laravel::hash::PasswordHash;
use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum UserRole {
    Admin,
    Contributor,
}

#[model]
#[derive(Authenticatable)]
pub struct User {
    pub id: i64,
    pub name: String,
    pub email: String,
    pub email_verified_at: Option<Timestamp>,
    #[serde(skip)]
    pub password: PasswordHash,
    #[default]
    pub role: UserRole,
    #[default]
    pub is_active: bool,
    #[serde(skip)]
    pub remember_token: Option<RememberToken>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

impl User {
    pub fn is_admin(&self) -> bool {
        self.is_active && self.role == UserRole::Admin
    }
}

pub struct AdminPolicy;

#[policy]
impl AdminPolicy {
    pub fn view_dashboard(user: &User) -> bool {
        user.is_admin()
    }

    pub fn manage_master_data(user: &User) -> bool {
        user.is_admin()
    }

    pub fn moderate_contributions(user: &User) -> bool {
        user.is_admin()
    }

    pub fn view_activity_logs(user: &User) -> bool {
        user.is_admin()
    }
}

#[factory(User)]
pub struct UserFactory;

impl UserFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<User> {
        create!(User {
            name: fake.name(),
            email: fake.unique().email(),
            email_verified_at: laravel::now(),
            password: "password",
            role: UserRole::Contributor,
            is_active: true,
        })
    }

    pub fn admin(self) -> Self {
        self.state(|user, _| user.role(UserRole::Admin))
    }

    pub fn inactive(self) -> Self {
        self.state(|user, _| user.is_active(false))
    }

    pub fn unverified(self) -> Self {
        self.state(|user, _| user.email_verified_at(None::<Timestamp>))
    }
}
