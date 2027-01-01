use serde_json::json;
use vercel_runtime::{run, Body, Error, Request, Response, StatusCode};

#[tokio::main]
async fn main() -> Result<(), Error> {
    run(handler).await
}

pub async fn handler(_req: Request) -> Result<Response<Body>, Error> {
    let payload = json!({
        "engine": "Rust Serverless (vercel-rust@4.0.9)",
        "tracks": [
            {
                "id": "beginner",
                "title": "Beginner PostgreSQL Track",
                "modules": 12,
                "level": "Foundation",
                "path": "/guides/beginner/"
            },
            {
                "id": "advanced",
                "title": "Advanced Analytical SQL Track",
                "modules": 10,
                "level": "Analytics & Business Logic",
                "path": "/guides/advanced/"
            }
        ],
        "guides": [
            { "slug": "postgresql-group-by-having", "title": "GROUP BY vs HAVING in PostgreSQL", "path": "/guides/postgresql-group-by-having/" },
            { "slug": "revenue-analysis-postgresql", "title": "Calculate Sales Revenue by City & Product", "path": "/guides/revenue-analysis-postgresql/" },
            { "slug": "postgresql-joins", "title": "PostgreSQL JOINs with Customer & Order Data", "path": "/guides/postgresql-joins/" },
            { "slug": "postgresql-case-when", "title": "PostgreSQL CASE WHEN for Business Analysis", "path": "/guides/postgresql-case-when/" },
            { "slug": "beginner-sql-portfolio-project", "title": "Build a Beginner SQL Portfolio Project", "path": "/guides/beginner-sql-portfolio-project/" }
        ]
    });

    Ok(Response::builder()
        .status(StatusCode::OK)
        .header("Content-Type", "application/json; charset=utf-8")
        .header("Cache-Control", "s-maxage=120, stale-while-revalidate=300")
        .body(payload.to_string().into())?)
}
