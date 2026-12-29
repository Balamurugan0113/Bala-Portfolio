# Excerpt from INFO Campus (timetable_service.py, lines 58-172)
def get_master_period_timings(db: Session) -> Dict[int, tuple[str, str]]:
    """Fetch active institutional timetable period timings configured by Admin."""
    configs = (
        db.query(PeriodTimingConfig)
        .filter(PeriodTimingConfig.is_active == True)
        .order_by(PeriodTimingConfig.period)
        .all()
    )
    if configs:
        return {c.period: (c.start_time, c.end_time) for c in configs}
    return DEFAULT_PERIOD_TIMINGS


def get_current_ist_datetime() -> datetime:
    """Returns the current real-time timestamp in Indian Standard Time (IST, UTC+05:30)."""
    return datetime.now(timezone.utc).astimezone(IST)


def check_period_timing_suitability(
    target_date: date,
    period_num: int,
    db: Session,
    grace_start_minutes: int = 15,
    grace_end_minutes: int = 15,
) -> tuple[bool, str, Dict[str, Any]]:
    """
    Validates whether attendance for a specific date and period can be marked in real time.
    Rule:
    - Regular faculty can only mark attendance during the suitable period timing (until period end + 15 mins extra).
    - If date is in the past, period has already ended (status: EXPIRED, can_mark: False).
    - If date is in the future, period has not arrived (status: UPCOMING, can_mark: False).
    - If date is today:
      - If current IST time > period_end_time (+ 15m grace), period has ended (status: EXPIRED, can_mark: False).
      - If period_start_time (- 15m grace) <= current IST time <= period_end_time (+ 15m grace), period is active (status: ACTIVE, can_mark: True).
      - If current IST time < period_start_time (- 15m grace), period is upcoming today (status: UPCOMING, can_mark: True).
    Returns:
    (is_valid, reason_message, timing_info)
    """
    now_ist = get_current_ist_datetime()
    today_ist = now_ist.date()
    current_time = now_ist.time()

    master_timings = get_master_period_timings(db)
    timing = master_timings.get(period_num, DEFAULT_PERIOD_TIMINGS.get(period_num, ("09:00 AM", "09:50 AM")))
    start_str, end_str = timing[0], timing[1]

    start_t = parse_time_str(start_str) or time(9, 0)
    end_t = parse_time_str(end_str) or time(9, 50)

    end_minutes = end_t.hour * 60 + end_t.minute
    cutoff_minutes = end_minutes + grace_end_minutes
    cutoff_h = (cutoff_minutes // 60) % 24
    cutoff_m = cutoff_minutes % 60
    cutoff_str = time(cutoff_h, cutoff_m).strftime("%I:%M %p")

    timing_info = {
        "period": period_num,
        "date": str(target_date),
        "start_time": start_str,
        "end_time": end_str,
        "cutoff_time": cutoff_str,
        "grace_extra_minutes": grace_end_minutes,
        "current_time": now_ist.strftime("%I:%M %p"),
        "today": str(today_ist),
    }

    # 1. Past dates: Attendance window has already closed for teaching faculty
    if target_date < today_ist:
        return (
            False,
            f"Attendance Window Closed: Period {period_num} for {target_date.strftime('%d %b %Y')} has already ended. "
            f"Per college regulations, teaching faculty cannot mark attendance after the period has ended. "
            f"Only the Class Advisor or Home Department HOD can record or modify past attendance.",
            {**timing_info, "status": "EXPIRED", "can_mark": False, "is_future": False}
        )

    # 2. Future dates: Period has not arrived - strictly locked for ALL roles
    if target_date > today_ist:
        return (
            False,
            f"Strict Regulation: Future date ({target_date.strftime('%d %b %Y')}) has not arrived. "
            f"Neither faculty, class advisor, nor HOD is permitted to record attendance in advance.",
            {**timing_info, "status": "FUTURE_LOCKED", "can_mark": False, "is_future": True}
        )

    # 3. Today: Check against period timing in IST
    curr_minutes = current_time.hour * 60 + current_time.minute
    start_minutes = start_t.hour * 60 + start_t.minute

    # Strictly lock future periods today that haven't commenced yet
    if curr_minutes < start_minutes:
        return (
            False,
            f"Strict Regulation: Period {period_num} is an upcoming future period today (starts at {start_str} IST). "
            f"Neither faculty, class advisor, nor HOD can record attendance for a future period until it commences at {start_str}.",
            {**timing_info, "status": "UPCOMING_LOCKED", "can_mark": False, "is_future": True}
        )

    # Check if period has already ended (current IST time past period end + 15 min grace)
    if curr_minutes > (end_minutes + grace_end_minutes):
        return (
            False,
            f"Attendance Window Closed: Period {period_num} ended at {end_str} IST today. "
            f"The 15-minute post-class grace window (open until {cutoff_str}) has expired. "
            f"Per college regulations, teaching faculty must mark attendance during class or within 15 minutes after the period ends. "
            f"Only the Class Advisor or Home Department HOD can record or modify attendance after this window.",
            {**timing_info, "status": "EXPIRED", "can_mark": False, "is_future": False}
        )

    # Period is currently active
    return (
        True,
        f"Period {period_num} is currently active ({start_str} - {end_str} IST). Attendance window is open until {cutoff_str} (+15 mins extra).",
        {**timing_info, "status": "ACTIVE", "can_mark": True, "is_future": False}
    )
