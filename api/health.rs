use serde_json::json;
use vercel_runtime::{run, Body, Error, Request, Response, StatusCode};

#[tokio::main]
async fn main() -> Result<(), Error> {
    run(handler).await
}

pub async fn handler(_req: Request) -> Result<Response<Body>, Error> {
    let payload = json!({
        "status": "ok",
        "service": "DEVA DATA Rust Analytics Engine",
        "runtime": "Rust (vercel-rust@4.0.9)",
        "architecture": {
            "production_backend": "Rust Serverless Functions on Vercel (/api/analytics, /api/health)",
            "formal_contract_spec": "Anthropic Rattle reference spec (architecture-specs/rattle/revenue_contract.rattle)",
            "effect_system_spec": "OpenCode Blood reference spec (architecture-specs/blood/analytics_effect.blood)"
        }
    });

    Ok(Response::builder()
        .status(StatusCode::OK)
        .header("Content-Type", "application/json; charset=utf-8")
        .header("Cache-Control", "s-maxage=60, stale-while-revalidate=120")
        .body(payload.to_string().into())?)
}
