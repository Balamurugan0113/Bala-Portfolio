# Excerpt from LoadX (security_service.py, lines 46-191)
def _parse_ip(raw: str) -> ipaddress.IPv4Address | ipaddress.IPv6Address | None:
    try:
        ip = ipaddress.ip_address(raw.strip("[]").split("%")[0])
        # Unwrap IPv4-mapped IPv6 addresses like ::ffff:169.254.169.254
        if isinstance(ip, ipaddress.IPv6Address) and ip.ipv4_mapped is not None:
            return ip.ipv4_mapped
        return ip
    except ValueError:
        return None


def _is_always_blocked_ip(ip: ipaddress.IPv4Address | ipaddress.IPv6Address) -> bool:
    if ip.is_link_local or ip.is_multicast or ip.is_unspecified:
        return True
    return any(ip in net for net in ALWAYS_BLOCKED_NETWORKS)


def _classify_ip(ip: ipaddress.IPv4Address | ipaddress.IPv6Address) -> TargetScope:
    if ip.is_loopback:
        return "localhost"
    if ip.is_private:
        return "private"
    return "external"


def resolve_hostname_ips(hostname: str, port: int) -> list[str]:
    """Resolve hostname to deduplicated IPv4/IPv6 strings."""
    literal = _parse_ip(hostname)
    if literal is not None:
        return [str(literal)]

    try:
        infos = socket.getaddrinfo(hostname, port, type=socket.SOCK_STREAM)
    except socket.gaierror as exc:
        raise URLSecurityError(f"DNS resolution failed for '{hostname}': {exc}") from exc

    ips: list[str] = []
    seen: set[str] = set()
    for info in infos:
        sockaddr = info[4]
        if not sockaddr:
            continue
        raw_ip = str(sockaddr[0])
        parsed = _parse_ip(raw_ip)
        if parsed is None:
            continue
        ip_str = str(parsed)
        if ip_str not in seen:
            seen.add(ip_str)
            ips.append(ip_str)
    if not ips:
        raise URLSecurityError(f"Hostname '{hostname}' did not resolve to any valid IP address.")
    return ips


def validate_url_syntax(raw_url: str) -> tuple[str, str, str, int, str]:
    """Validate URL format, scheme, credentials, and blocked hostnames."""
    if not raw_url or not isinstance(raw_url, str):
        raise URLSecurityError("URL is required.")
    candidate = raw_url.strip()
    if any(ch.isspace() for ch in candidate) or "\x00" in candidate:
        raise URLSecurityError("URL must not contain whitespace or control characters.")

    parsed = urlparse(candidate)
    scheme = (parsed.scheme or "").lower()
    if scheme not in ("http", "https"):
        raise URLSecurityError("Only http:// and https:// URLs are supported.")
    if parsed.username or parsed.password:
        raise URLSecurityError("URLs must not embed credentials. Use the Authentication configuration instead.")
    if not parsed.hostname:
        raise URLSecurityError("URL must contain a valid hostname.")

    hostname = parsed.hostname.lower().rstrip(".")
    settings = get_settings()
    if hostname in settings.blocked_hostname_set:
        raise URLSecurityError(f"Host '{hostname}' is unconditionally blocked by security policy.")

    # Block common metadata hostname suffixes
    if hostname.endswith(".internal") and "metadata" in hostname:
        raise URLSecurityError(f"Host '{hostname}' is unconditionally blocked by security policy.")

    try:
        port = parsed.port or (443 if scheme == "https" else 80)
    except ValueError as exc:
        raise URLSecurityError("URL port is invalid.") from exc
    if not (1 <= port <= 65535):
        raise URLSecurityError("URL port must be between 1 and 65535.")

    path = parsed.path or "/"
    query = f"?{parsed.query}" if parsed.query else ""
    host_display = f"[{hostname}]" if ":" in hostname else hostname
    default_port = 443 if scheme == "https" else 80
    netloc = host_display if port == default_port else f"{host_display}:{port}"
    normalized = f"{scheme}://{netloc}{path}{query}"
    return normalized, scheme, hostname, port, path


def check_ips_against_policy(
    hostname: str,
    ips: list[str],
    *,
    allow_localhost_override: bool | None = None,
    allow_private_override: bool | None = None,
    allow_external_override: bool | None = None,
) -> TargetScope:
    """Validate every resolved IP against unconditional blocks and policy flags."""
    settings = get_settings()
    allow_localhost = settings.allow_localhost_targets if allow_localhost_override is None else allow_localhost_override
    allow_private = settings.allow_private_targets if allow_private_override is None else allow_private_override
    allow_external = settings.allow_external_targets if allow_external_override is None else allow_external_override

    scopes: set[TargetScope] = set()
    for raw_ip in ips:
        ip = _parse_ip(raw_ip)
        if ip is None:
            raise URLSecurityError(f"Invalid resolved IP address: '{raw_ip}'.")
        if _is_always_blocked_ip(ip):
            raise URLSecurityError(
                f"Target '{hostname}' resolves to blocked link-local, metadata, or reserved IP {ip}."
            )
        scope = _classify_ip(ip)
        scopes.add(scope)

        if scope == "localhost" and not allow_localhost:
            raise URLSecurityError(
                f"Localhost/loopback target '{hostname}' ({ip}) is blocked. "
                "Enable ALLOW_LOCALHOST_TARGETS=true in .env only for testing your own local applications."
            )
        if scope == "private" and not allow_private:
            raise URLSecurityError(
                f"Private network target '{hostname}' ({ip}) is blocked by SSRF protection. "
                "Enable ALLOW_PRIVATE_TARGETS=true only for explicitly owned private lab servers."
            )
        if scope == "external" and not allow_external:
            raise URLSecurityError(
                f"External target '{hostname}' ({ip}) is disabled by ALLOW_EXTERNAL_TARGETS=false."
            )

    # Mixed resolution check (e.g. DNS rebinding returning public + private/loopback)
    if len(scopes) > 1:
        raise URLSecurityError(
            f"Target '{hostname}' resolved to mixed network scopes ({', '.join(sorted(scopes))}); "
            "rejected to prevent DNS rebinding."
        )

    return next(iter(scopes))
