use serde::Serialize;
use serde_json::json;
use std::collections::BTreeMap;
use vercel_runtime::{run, Body, Error, Request, Response, StatusCode};

#[derive(Clone, Copy)]
struct OrderRow {
    city: &'static str,
    category: &'static str,
    status: &'static str,
    gross_inr: u64,
    discount_pct: u64,
}

const DATASET: &[OrderRow] = &[
    OrderRow { city: "Kolkata",   category: "Electronics", status: "Delivered", gross_inr: 142000, discount_pct: 10 },
    OrderRow { city: "Kolkata",   category: "Home Office", status: "Delivered", gross_inr: 118500, discount_pct: 8  },
    OrderRow { city: "Kolkata",   category: "Accessories", status: "Delivered", gross_inr: 84000,  discount_pct: 12 },
    OrderRow { city: "Kolkata",   category: "Electronics", status: "Returned",  gross_inr: 41000,  discount_pct: 25 },
    OrderRow { city: "Mumbai",    category: "Electronics", status: "Delivered", gross_inr: 168000, discount_pct: 15 },
    OrderRow { city: "Mumbai",    category: "Home Office", status: "Delivered", gross_inr: 96000,  discount_pct: 5  },
    OrderRow { city: "Mumbai",    category: "Accessories", status: "Returned",  gross_inr: 34000,  discount_pct: 30 },
    OrderRow { city: "Bengaluru", category: "Electronics", status: "Delivered", gross_inr: 154000, discount_pct: 12 },
    OrderRow { city: "Bengaluru", category: "Home Office", status: "Delivered", gross_inr: 89000,  discount_pct: 6  },
    OrderRow { city: "Bengaluru", category: "Accessories", status: "Delivered", gross_inr: 52000,  discount_pct: 18 },
    OrderRow { city: "Delhi",     category: "Electronics", status: "Delivered", gross_inr: 129000, discount_pct: 14 },
    OrderRow { city: "Delhi",     category: "Home Office", status: "Delivered", gross_inr: 76000,  discount_pct: 9  },
    OrderRow { city: "Delhi",     category: "Accessories", status: "Returned",  gross_inr: 28000,  discount_pct: 22 },
];

#[derive(Serialize)]
struct CityMetric {
    city: String,
    orders: usize,
    net_revenue_inr: u64,
    gross_revenue_inr: u64,
}

/// Overflow-safe net revenue calculation mirroring the Rattle contract invariant:
/// requires: discount_pct <= 100
/// ensures:  result <= gross_inr
fn verified_net_revenue(gross_inr: u64, discount_pct: u64) -> Option<u64> {
    if discount_pct > 100 {
        return None;
    }
    let keep_pct = 100u64.checked_sub(discount_pct)?;
    gross_inr.checked_mul(keep_pct)?.checked_div(100)
}

fn parse_query_params(query: &str) -> BTreeMap<String, String> {
    let mut map = BTreeMap::new();
    for pair in query.split('&') {
        if let Some((k, v)) = pair.split_once('=') {
            map.insert(k.to_lowercase(), v.replace("%20", " "));
        }
    }
    map
}

#[tokio::main]
async fn main() -> Result<(), Error> {
    run(handler).await
}

pub async fn handler(req: Request) -> Result<Response<Body>, Error> {
    let query_str = req.uri().query().unwrap_or("");
    let params = parse_query_params(query_str);

    let city_filter = params
        .get("city")
        .map(|s| s.as_str())
        .unwrap_or("All");
    let status_filter = params
        .get("status")
        .map(|s| s.as_str())
        .unwrap_or("Delivered");
    let max_discount: u64 = params
        .get("max_discount")
        .and_then(|s| s.parse::<u64>().ok())
        .unwrap_or(35)
        .min(100);

    let mut total_orders: usize = 0;
    let mut total_gross: u64 = 0;
    let mut total_net: u64 = 0;
    let mut by_city: BTreeMap<String, (usize, u64, u64)> = BTreeMap::new();

    for row in DATASET {
        if !city_filter.eq_ignore_ascii_case("All")
            && !row.city.eq_ignore_ascii_case(city_filter)
        {
            continue;
        }
        if !status_filter.eq_ignore_ascii_case("All")
            && !row.status.eq_ignore_ascii_case(status_filter)
        {
            continue;
        }
        if row.discount_pct > max_discount {
            continue;
        }

        if let Some(net) = verified_net_revenue(row.gross_inr, row.discount_pct) {
            total_orders = total_orders.saturating_add(1);
            total_gross = total_gross.saturating_add(row.gross_inr);
            total_net = total_net.saturating_add(net);

            let entry = by_city.entry(row.city.to_string()).or_insert((0, 0, 0));
            entry.0 = entry.0.saturating_add(1);
            entry.1 = entry.1.saturating_add(net);
            entry.2 = entry.2.saturating_add(row.gross_inr);
        }
    }

    let avg_order_value = if total_orders > 0 {
        total_net / (total_orders as u64)
    } else {
        0
    };
    let discount_impact = total_gross.saturating_sub(total_net);

    let mut breakdown: Vec<CityMetric> = by_city
        .into_iter()
        .map(|(city, (orders, net_revenue_inr, gross_revenue_inr))| CityMetric {
            city,
            orders,
            net_revenue_inr,
            gross_revenue_inr,
        })
        .collect();
    breakdown.sort_by(|a, b| b.net_revenue_inr.cmp(&a.net_revenue_inr));

    let payload = json!({
        "engine": "Rust Serverless (vercel-rust)",
        "filters": {
            "city": city_filter,
            "status": status_filter,
            "max_discount": max_discount
        },
        "summary": {
            "orders": total_orders,
            "gross_revenue_inr": total_gross,
            "net_revenue_inr": total_net,
            "avg_order_value_inr": avg_order_value,
            "discount_impact_inr": discount_impact
        },
        "by_city": breakdown
    });

    Ok(Response::builder()
        .status(StatusCode::OK)
        .header("Content-Type", "application/json; charset=utf-8")
        .header("Cache-Control", "s-maxage=30, stale-while-revalidate=60")
        .body(payload.to_string().into())?)
}
