# Excerpt from AI Assistant Suite (response_validator.py, lines 69-119)
    def _compute_grounding(self, response: str, source_docs: list) -> float:
        if not source_docs:
            return 0.0
        response_words = set(re.findall(r'\w+', response.lower()))
        if not response_words:
            return 0.0
        source_text = " ".join(d.page_content.lower() for d in source_docs)
        source_words = set(re.findall(r'\w+', source_text))
        if not source_words:
            return 0.0
        overlap = len(response_words & source_words)
        score = overlap / len(response_words)
        return min(1.0, score * 1.5)

    def _detect_hallucinations(self, response: str, source_docs: list) -> list:
        warnings = []
        if not source_docs:
            return ["No source documents available for verification."]

        specific_claims = re.findall(
            r'(\d+[\.\,]?\d*\s*(?:dollars?|rs?|%|percent|days?|weeks?|months?|years?|gb|tb|gb|ghz|ram))',
            response, re.IGNORECASE
        )

        unified_source = " ".join(d.page_content.lower() for d in source_docs).lower()
        for claim in specific_claims:
            normalized = claim.lower().strip()
            if normalized not in unified_source:
                warnings.append(f"Unverified numeric claim: '{normalized}'")

        org_pattern = r'([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*\s+(?:Inc|Corp|LLC|Ltd|Company|Technologies|Solutions))'
        orgs = re.findall(org_pattern, response)
        for org in orgs:
            if org.lower() not in unified_source:
                warnings.append(f"Organization '{org}' not found in sources")

        return warnings

    def _check_relevance(self, response: str, question: str) -> float:
        q_words = set(re.findall(r'\w+', question.lower()))
        r_words = set(re.findall(r'\w+', response.lower()))
        if not q_words or not r_words:
            return 0.5
        stop_words = {'the', 'a', 'an', 'is', 'are', 'was', 'were', 'in', 'on', 'at',
                      'to', 'for', 'of', 'and', 'or', 'do', 'does', 'did', 'can', 'will',
                      'what', 'how', 'why', 'when', 'where', 'which', 'who'}
        q_content = q_words - stop_words
        if not q_content:
            return 0.5
        overlap = len(q_content & r_words)
        return min(1.0, overlap / len(q_content))
