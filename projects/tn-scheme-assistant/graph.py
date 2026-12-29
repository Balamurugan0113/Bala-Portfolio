# Excerpt from TN Scheme Assistant (graph.py, lines 88-143)
from app.agent.state import AgentState
from app.agent.nodes import (
    classify_intent,
    rewrite_query,
    live_fetch,
    generate,
    guard_output,
)
from app.rules.engine import engine


def route_query(state: AgentState) -> dict:
    result = engine.evaluate_pre(state)
    if result.get("blocked") is True:
        return {"blocked": True, "reply": result.get("reply", "I cannot answer that.")}
    return {"blocked": False}


def is_blocked(state: AgentState) -> str:
    if state.get("blocked"):
        return "out_of_scope"
    return "in_scope"


def is_guarded(state: AgentState) -> str:
    return "end"


workflow = StateGraph(AgentState)

workflow.add_node("route_query", route_query)
workflow.add_node("classify_intent", classify_intent)
workflow.add_node("rewrite_query", rewrite_query)
workflow.add_node("live_fetch", live_fetch)
workflow.add_node("generate", generate)
workflow.add_node("guard_output", guard_output)

workflow.set_entry_point("route_query")

workflow.add_conditional_edges(
    "route_query",
    is_blocked,
    {"out_of_scope": END, "in_scope": "classify_intent"},
)

workflow.add_edge("classify_intent", "rewrite_query")
workflow.add_edge("rewrite_query", "live_fetch")
workflow.add_edge("live_fetch", "generate")
workflow.add_edge("generate", "guard_output")
workflow.add_conditional_edges(
    "guard_output",
    is_guarded,
    {"end": END},
)

graph = workflow.compile()
