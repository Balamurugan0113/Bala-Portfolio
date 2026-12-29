# Excerpt from TN Scheme Assistant (retriever.py, lines 52-164)
class Retriever:
    def __init__(self, top_k: int = 5, rrf_k: int = 60):
        self.top_k = top_k
        self.rrf_k = rrf_k

    def retrieve(
        self,
        query: str,
        where: Optional[dict] = None,
        top_k: Optional[int] = None,
    ) -> list[dict]:
        k = top_k or self.top_k
        if not query.strip() or store.count() == 0:
            return []

        # 1. Retrieve dense candidates from vector store (broad pool for fusion)
        try:
            query_embedding = embed_query(query)
            pool_size = min(300, store.count())
            dense_results = store.query(query_embedding, n_results=pool_size, where=where)
        except Exception as e:
            print(f"Dense retrieval error: {e}")
            return []

        if dense_results is None or "documents" not in dense_results:
            return []

        raw_docs = dense_results.get("documents")
        if raw_docs is None or len(raw_docs) == 0 or len(raw_docs[0]) == 0:
            return []

        ids = [str(x) for x in list(dense_results["ids"][0])]
        documents = [str(x) for x in list(dense_results["documents"][0])]
        metadatas = [dict(x) for x in list(dense_results["metadatas"][0])]
        raw_distances = dense_results.get("distances")
        if raw_distances is not None and len(raw_distances) > 0 and len(raw_distances[0]) > 0:
            distances = [float(x) for x in list(raw_distances[0])]
        else:
            distances = [0.5] * len(ids)

        dense_docs = list(zip(ids, documents, metadatas, distances))

        # 2. Sparse Lexical Scoring via BM25 across candidates (including scheme names & departments)
        enriched_corpus = [
            f"{m.get('scheme_name', '')} {m.get('department', '')} {d}".lower()
            for d, m in zip(documents, metadatas)
        ]
        tokenized_corpus = [
            [w for w in re.findall(r"[\w\u0B80-\u0BFF]+", doc) if len(w) > 1 and w not in _STOP_WORDS]
            for doc in enriched_corpus
        ]
        tokenized_query = [
            w for w in re.findall(r"[\w\u0B80-\u0BFF]+", query.lower()) if len(w) > 1 and w not in _STOP_WORDS
        ]

        if not tokenized_corpus or not tokenized_query:
            bm25_scores = [0.0] * len(documents)
        else:
            bm25 = BM25Okapi(tokenized_corpus)
            bm25_scores = [float(x) for x in bm25.get_scores(tokenized_query)]

        # 3. Compute RRF Rank Fusion
        dense_ranked_indices = sorted(range(len(dense_docs)), key=lambda i: distances[i])
        dense_rank_map = {idx: rank + 1 for rank, idx in enumerate(dense_ranked_indices)}

        bm25_ranked_indices = sorted(range(len(bm25_scores)), key=lambda i: bm25_scores[i], reverse=True)
        bm25_rank_map = {idx: rank + 1 for rank, idx in enumerate(bm25_ranked_indices)}

        max_bm25 = max(bm25_scores) if len(bm25_scores) > 0 and max(bm25_scores) > 0 else 1.0

        doc_scores = {}
        for i, (doc_id, doc_text, meta, distance) in enumerate(dense_docs):
            sim_score = max(0.0, 1.0 - (distance / 2.0))
            norm_bm25 = max(0.0, bm25_scores[i] / max_bm25) if max_bm25 > 0 else 0.0

            r_dense = dense_rank_map.get(i, len(dense_docs))
            r_bm25 = bm25_rank_map.get(i, len(dense_docs))

            # Weight BM25 higher if strong keyword match present
            bm25_weight = 0.5 if norm_bm25 > 0.3 else 0.4
            dense_weight = 1.0 - bm25_weight

            rrf_score = (dense_weight / (self.rrf_k + r_dense)) + (bm25_weight / (self.rrf_k + r_bm25))
            composite_score = min(1.0, (sim_score * dense_weight) + (norm_bm25 * bm25_weight))

            doc_scores[doc_id] = {
                "id": doc_id,
                "text": doc_text,
                "metadata": meta,
                "score": round(composite_score, 4),
                "rrf_score": round(rrf_score, 6),
                "dense_distance": round(distance, 4),
                "bm25_score": round(bm25_scores[i], 4),
                "field": meta.get("field", ""),
                "scheme_name": meta.get("scheme_name", ""),
                "department": meta.get("department", ""),
            }

        # 4. Rank by RRF Score
        ranked = sorted(doc_scores.values(), key=lambda x: x["rrf_score"], reverse=True)

        # 5. Group and Deduplicate by Scheme ID
        seen_schemes = set()
        deduped = []
        for doc in ranked:
            sid = doc["metadata"].get("scheme_id", doc["id"])
            if sid not in seen_schemes:
                seen_schemes.add(sid)
                deduped.append(doc)
            if len(deduped) >= k:
                break

        return deduped[:k]
