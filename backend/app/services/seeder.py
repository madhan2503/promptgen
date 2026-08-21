from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from datetime import datetime, timedelta, timezone
import json
from app.models.models import Prompt, PromptVersion, Evaluation, Experiment, ExperimentResult

async def seed_initial_data(db: AsyncSession):
    # Check if already seeded
    res = await db.execute(select(func.count(Prompt.id)))
    count = res.scalar() or 0
    if count > 0:
        return

    # Seed 1: Java Linked List Reversal (Requirement #22)
    p1 = Prompt(
        original_prompt="Give me a Java program to reverse a linked list.",
        intent="Coding",
        intent_confidence=96.5,
        topic="Java Singly Linked List Reversal",
        target_audience="Developers & Computer Science Students",
        complexity_level="Intermediate",
        technical_domain="Data Structures & Algorithms",
        constraints_json=json.dumps([
            "Language: Java",
            "Must be singly-linked list",
            "In-place iterative reversal (O(1) auxiliary space)",
            "Include Time Complexity O(N) and Space Complexity O(1)",
            "Include runnable main method with before/after printout"
        ]),
        output_format="Structured Markdown with Java Code Block",
        selected_strategy="Structured + Constraint Prompting",
        strategy_rationale="Coding data structure implementations requires explicit type safety, pointer mutation rules, O(1) space constraints, and edge-case handling.",
        is_demo=True,
        created_at=datetime.now(timezone.utc) - timedelta(days=2)
    )
    db.add(p1)
    await db.flush()

    pv1 = PromptVersion(
        prompt_id=p1.id,
        version_number=1,
        engineered_prompt="""### [ROLE]
You are a Principal Software Engineer and Master Algorithms Instructor specializing in Data Structures & Algorithms.

### [OBJECTIVE]
Implement an in-place reversal of a singly linked list in Java.

### [CONSTRAINTS & RULES]
- Language: Java (Modern standards)
- Must include complete runnable code with zero syntax errors
- In-place iteration with O(1) auxiliary memory
- State Time Complexity O(N) and Space Complexity O(1)
- Handle edge cases: null head, single node

### [OUTPUT FORMAT]
Structured Markdown with Node definition, reversal method, test harness, and pointer walkthrough.""",
        response_text="""# Java Singly Linked List Reversal

```java
public class LinkedListReversal {
    public static class ListNode {
        int val;
        ListNode next;
        ListNode(int val) { this.val = val; }
    }

    public static ListNode reverseList(ListNode head) {
        ListNode prev = null;
        ListNode curr = head;
        while (curr != null) {
            ListNode nextTemp = curr.next;
            curr.next = prev;
            prev = curr;
            curr = nextTemp;
        }
        return prev;
    }
}
```

## Complexity Analysis
- **Time Complexity:** O(N)
- **Space Complexity:** O(1)""",
        weaknesses_identified="Initial version lacks a dry-run step table and printable main demo harness.",
        changes_applied="Initial baseline generation.",
        latency_ms=420,
        created_at=datetime.now(timezone.utc) - timedelta(days=2)
    )
    db.add(pv1)
    await db.flush()

    e1 = Evaluation(
        prompt_version_id=pv1.id,
        relevance=94,
        clarity=92,
        completeness=88,
        instruction_following=95,
        accuracy=96,
        consistency=90,
        overall_score=93,
        strengths_json=json.dumps([
            "Clean O(N) iterative logic with zero auxiliary allocations.",
            "Idiomatic Java class definition and pointer mutation.",
            "Accurate time and space complexity annotations."
        ]),
        weaknesses_json=json.dumps([
            "Could include a step-by-step ASCII pointer state diagram."
        ]),
        suggestions_json=json.dumps([
            "Add step-by-step dry run trace table."
        ]),
        created_at=datetime.now(timezone.utc) - timedelta(days=2)
    )
    db.add(e1)

    # Seed 2: DBMS Normalization (Requirement #3)
    p2 = Prompt(
        original_prompt="Explain normalization in DBMS.",
        intent="Education",
        intent_confidence=94.2,
        topic="DBMS Normalization (1NF, 2NF, 3NF, BCNF)",
        target_audience="Beginner / Computer Science Student",
        complexity_level="Beginner",
        technical_domain="Database Management Systems",
        constraints_json=json.dumps([
            "Start with intuitive non-technical filing cabinet analogy",
            "Cover 1NF, 2NF, 3NF, and BCNF step by step",
            "Provide concrete violation vs resolved table schemas",
            "Include summary anomaly matrix"
        ]),
        output_format="Pedagogical Tutorial with Markdown Tables",
        selected_strategy="Role + Structured Prompting",
        strategy_rationale="Educational inquiries targeting beginners benefit most from an experienced instructor persona and progressive conceptual breakdown from intuition to formal schemas.",
        is_demo=True,
        created_at=datetime.now(timezone.utc) - timedelta(days=1)
    )
    db.add(p2)
    await db.flush()

    pv2 = PromptVersion(
        prompt_id=p2.id,
        version_number=1,
        engineered_prompt="""### [ROLE]
Act as an experienced DBMS Instructor known for crystal-clear pedagogical clarity.

### [CONTEXT]
Target Audience: Beginner Computer Science Student
Domain: Database Management Systems

### [OBJECTIVE]
Explain database normalization from core intuition through 1NF, 2NF, 3NF, and BCNF.

### [EXECUTION PROCESS]
1. Intuitive everyday analogy (e.g. filing cabinet redundancy).
2. Step-by-step breakdown of 1NF, 2NF, 3NF, and BCNF with violation examples.
3. Summary comparison matrix showing which anomaly each form resolves.""",
        response_text="""# Database Normalization in DBMS

## 1. High-Level Intuition
Normalization is like organizing your pantry so ingredients aren't duplicated across multiple shelves, preventing stale data when you update a recipe.

## 2. Normal Forms
- **1NF:** Eliminate repeating groups and ensure atomic values.
- **2NF:** Remove partial dependencies on composite keys.
- **3NF:** Remove transitive dependencies.
- **BCNF:** Ensure every determinant is a candidate key.""",
        weaknesses_identified="Brief definitions; lacks full table schemas.",
        changes_applied="Initial educational generation.",
        latency_ms=380,
        created_at=datetime.now(timezone.utc) - timedelta(days=1)
    )
    db.add(pv2)
    await db.flush()

    e2 = Evaluation(
        prompt_version_id=pv2.id,
        relevance=92,
        clarity=94,
        completeness=85,
        instruction_following=91,
        accuracy=93,
        consistency=90,
        overall_score=91,
        strengths_json=json.dumps([
            "Excellent pedagogical intuition and accessible language.",
            "Structured progressive sequence across all normal forms."
        ]),
        weaknesses_json=json.dumps([
            "Could illustrate with explicit SQL schema snippets."
        ]),
        suggestions_json=json.dumps([
            "Provide before/after relational tables for 2NF and 3NF."
        ]),
        created_at=datetime.now(timezone.utc) - timedelta(days=1)
    )
    db.add(e2)

    # Seed 3: Multi-Strategy Experiment on Cloud Computing (Requirement #15)
    exp = Experiment(
        topic="Explain Cloud Computing Architecture & Service Models",
        description="Empirical benchmark evaluating Zero-Shot vs Role vs Few-Shot vs Structured prompting on a core cloud architecture task.",
        created_at=datetime.now(timezone.utc) - timedelta(hours=12)
    )
    db.add(exp)
    await db.flush()

    exp_data = [
        ("Structured + Constraint Prompting", 93, 94, 93, 92, 95, 94, 91, 390),
        ("Few-Shot Prompting", 89, 90, 88, 89, 91, 90, 88, 410),
        ("Role + Structured Prompting", 88, 89, 92, 87, 88, 89, 87, 360),
        ("Zero-Shot Prompting", 73, 75, 76, 68, 72, 77, 72, 280),
    ]

    for strat, overall, rel, clar, comp, inst, acc, cons, lat in exp_data:
        res = ExperimentResult(
            experiment_id=exp.id,
            strategy_name=strat,
            engineered_prompt=f"Engineered prompt template under strategy: {strat}",
            response_text=f"Benchmark response evaluating cloud service models (IaaS, PaaS, SaaS) under {strat}.",
            overall_score=overall,
            relevance=rel,
            clarity=clar,
            completeness=comp,
            instruction_following=inst,
            accuracy=acc,
            consistency=cons,
            latency_ms=lat,
            created_at=datetime.now(timezone.utc) - timedelta(hours=12)
        )
        db.add(res)

    await db.commit()
