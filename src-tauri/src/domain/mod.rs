//! Core data-platform domain model.
//!
//! External adapters (`crate::models`) stay separate from core user data so
//! external-source schemas cannot leak into core persistence.

mod achievements;
mod derived_values;
mod expression;
mod ids;
mod memory;
mod missions;
mod packs;
mod records;
mod repository;
mod skills;
mod status;
mod validation;

pub use achievements::*;
pub use derived_values::*;
pub use expression::*;
pub use ids::*;
pub use memory::*;
pub use missions::*;
pub use packs::*;
pub use records::*;
pub use repository::*;
pub use skills::*;
pub use status::*;
pub use validation::*;

pub const REPOSITORY_SCHEMA_VERSION: u32 = 1;
pub const PACK_SCHEMA_VERSION: u32 = 1;
pub const SCHEMA_VERSION: u32 = REPOSITORY_SCHEMA_VERSION;
