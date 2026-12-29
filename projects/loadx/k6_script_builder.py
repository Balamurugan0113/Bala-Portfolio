# Excerpt from LoadX (k6_script_builder.py, lines 209-226)
def _build_thresholds(thresholds_cfg: dict[str, Any]) -> dict[str, list[str]]:
    k6_thresholds: dict[str, list[str]] = {}
    dur_rules: list[str] = []
    if thresholds_cfg.get("p95_ms"):
        dur_rules.append(f"p(95)<{float(thresholds_cfg['p95_ms']):.1f}")
    if thresholds_cfg.get("p99_ms"):
        dur_rules.append(f"p(99)<{float(thresholds_cfg['p99_ms']):.1f}")
    if dur_rules:
        k6_thresholds["http_req_duration"] = dur_rules

    if thresholds_cfg.get("error_rate_pct") is not None:
        rate = float(thresholds_cfg["error_rate_pct"]) / 100.0
        k6_thresholds["http_req_failed"] = [f"rate<{rate:.4f}"]

    if thresholds_cfg.get("min_rps"):
        k6_thresholds["http_reqs"] = [f"rate>{float(thresholds_cfg['min_rps']):.2f}"]
    return k6_thresholds

