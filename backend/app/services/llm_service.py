import time
import httpx
import json
from typing import Tuple, Optional
from app.core.config import settings

class LLMService:
    @staticmethod
    async def generate_response(
        prompt_text: str,
        system_role: Optional[str] = None,
        custom_provider: Optional[str] = None,
        custom_model: Optional[str] = None
    ) -> Tuple[str, int, bool]:
        """
        Executes prompt via configured provider or realistic Demo Mode.
        Returns: (response_text, latency_ms, is_demo)
        """
        start_time = time.time()
        provider = (custom_provider or settings.ACTIVE_PROVIDER).lower()
        model = custom_model or settings.ACTIVE_MODEL
        demo_mode = settings.DEMO_MODE or (provider == "demo")

        # Check for real API keys
        if provider == "openai" and settings.OPENAI_API_KEY:
            try:
                response = await LLMService._call_openai(prompt_text, system_role, model)
                latency = int((time.time() - start_time) * 1000)
                return response, latency, False
            except Exception as e:
                # Graceful fallback to demo mode on API error
                pass

        elif provider == "gemini" and settings.GEMINI_API_KEY:
            try:
                response = await LLMService._call_gemini(prompt_text, model)
                latency = int((time.time() - start_time) * 1000)
                return response, latency, False
            except Exception as e:
                pass

        elif provider == "anthropic" and settings.ANTHROPIC_API_KEY:
            try:
                response = await LLMService._call_anthropic(prompt_text, system_role, model)
                latency = int((time.time() - start_time) * 1000)
                return response, latency, False
            except Exception as e:
                pass

        elif provider == "groq" and settings.GROQ_API_KEY:
            try:
                response = await LLMService._call_groq(prompt_text, system_role, model)
                latency = int((time.time() - start_time) * 1000)
                return response, latency, False
            except Exception as e:
                pass

        elif provider == "ollama":
            try:
                response = await LLMService._call_ollama(prompt_text, model)
                latency = int((time.time() - start_time) * 1000)
                return response, latency, False
            except Exception as e:
                pass

        # Realistic Demo Mode generation
        simulated_delay = 0.4
        time.sleep(simulated_delay)
        response = LLMService._generate_demo_response(prompt_text)
        latency = int((time.time() - start_time) * 1000)
        return response, latency, True

    @staticmethod
    def _generate_demo_response(prompt_text: str) -> str:
        text_lower = prompt_text.lower()

        # 1. Java Linked List Reversal (Requirement #22 example)
        if "linked list" in text_lower or ("reverse" in text_lower and "java" in text_lower):
            return (
                "# Java Singly Linked List Reversal\n\n"
                "## 1. Problem Overview & Edge Cases\n"
                "Reversing a singly linked list involves mutating the `next` pointers so each node points to its predecessor.\n"
                "**Edge Cases Handled:**\n"
                "- Empty list (`head == null`)\n"
                "- Single element list (`head.next == null`)\n"
                "- Multi-node arbitrary list\n\n"
                "## 2. Complete Runnable Implementation\n\n"
                "```java\n"
                "public class LinkedListReversal {\n"
                "    // Definition for singly-linked list node\n"
                "    public static class ListNode {\n"
                "        int val;\n"
                "        ListNode next;\n"
                "        ListNode(int val) { this.val = val; this.next = null; }\n"
                "        ListNode(int val, ListNode next) { this.val = val; this.next = next; }\n"
                "    }\n\n"
                "    /**\n"
                "     * Reverses a singly-linked list iteratively in O(N) time and O(1) auxiliary space.\n"
                "     * @param head Head node of the original list\n"
                "     * @return New head node of the reversed list\n"
                "     */\n"
                "    public static ListNode reverseList(ListNode head) {\n"
                "        ListNode prev = null;\n"
                "        ListNode current = head;\n\n"
                "        while (current != null) {\n"
                "            ListNode nextTemp = current.next; // 1. Preserve next node\n"
                "            current.next = prev;             // 2. Reverse current pointer\n"
                "            prev = current;                  // 3. Step prev forward\n"
                "            current = nextTemp;              // 4. Step current forward\n"
                "        }\n"
                "        return prev; // prev is the new head\n"
                "    }\n\n"
                "    // Utility to print linked list\n"
                "    public static void printList(ListNode head) {\n"
                "        ListNode curr = head;\n"
                "        while (curr != null) {\n"
                "            System.out.print(curr.val + (curr.next != null ? \" -> \" : \"\\n\"));\n"
                "            curr = curr.next;\n"
                "        }\n"
                "    }\n\n"
                "    public static void main(String[] args) {\n"
                "        // Test: 1 -> 2 -> 3 -> 4 -> 5\n"
                "        ListNode head = new ListNode(1, new ListNode(2, new ListNode(3, new ListNode(4, new ListNode(5)))));\n"
                "        System.out.println(\"Original List:\");\n"
                "        printList(head);\n\n"
                "        ListNode reversed = reverseList(head);\n"
                "        System.out.println(\"Reversed List:\");\n"
                "        printList(reversed); // Output: 5 -> 4 -> 3 -> 2 -> 1\n"
                "    }\n"
                "}\n"
                "```\n\n"
                "## 3. Step-by-Step Logic Walkthrough\n"
                "We maintain three pointers: `prev` (initialized to `null`), `current` (initialized to `head`), and `nextTemp` (stores `current.next`).\n"
                "At each step:\n"
                "1. `nextTemp = current.next` saves the reference to the rest of the list.\n"
                "2. `current.next = prev` reverses the pointer of the current node.\n"
                "3. `prev = current` shifts the `prev` boundary forward.\n"
                "4. `current = nextTemp` advances `current` to the next unprocessed node.\n\n"
                "## 4. Complexity Analysis\n"
                "- **Time Complexity:** **O(N)** where $N$ is the number of nodes. Every node is visited exactly once.\n"
                "- **Space Complexity:** **O(1)** auxiliary space. Only three reference pointers are allocated in memory.\n\n"
                "## 5. Dry Run Example\n"
                "| Iteration | current | current.next (before) | current.next (after) | prev | nextTemp |\n"
                "| :--- | :--- | :--- | :--- | :--- | :--- |\n"
                "| Initial | 1 | 2 | null | null | - |\n"
                "| Step 1 | 1 | 2 | null | 1 | 2 |\n"
                "| Step 2 | 2 | 3 | 1 | 2 | 3 |\n"
                "| Step 3 | 3 | null | 2 | 3 | null |\n"
                "| Terminated | null | - | - | 3 (New Head) | null |\n"
            )

        # 2. DBMS Normalization (Requirement #3 example)
        elif "normalization" in text_lower or "dbms" in text_lower:
            return (
                "# Comprehensive Guide to Database Normalization in DBMS\n\n"
                "## 1. High-Level Intuition & Real-World Analogy\n"
                "Imagine organizing a disorganized physical filing cabinet where an employee's address is photocopied across 50 separate project folders. If the employee moves, you must update 50 files. If you miss one, your records become inconsistent.\n\n"
                "**Database Normalization** is the systematic process of organizing data in a relational database to:\n"
                "1. **Eliminate redundant data** (save storage and prevent update anomalies).\n"
                "2. **Ensure data dependencies make logical sense** (enforce referential integrity).\n\n"
                "## 2. The Normal Forms: Step-by-Step Breakdown\n\n"
                "### First Normal Form (1NF): Atomic Values\n"
                "- **Rule:** Every column must hold atomic (indivisible) values, and each record must be unique.\n"
                "- **Before (Violation):** `Courses: [\"Math\", \"Physics\", \"CS\"]` in one cell.\n"
                "- **After (1NF):** Split into separate rows or a related table with one course per row.\n\n"
                "### Second Normal Form (2NF): Full Functional Dependency\n"
                "- **Rule:** Must be in 1NF **AND** have no *partial dependency* (no non-key attribute depends on only a subset of a composite primary key).\n"
                "- **Solution:** Decompose tables so non-key attributes depend on the entire candidate key.\n\n"
                "### Third Normal Form (3NF): No Transitive Dependency\n"
                "- **Rule:** Must be in 2NF **AND** have no *transitive dependencies* ($X \\rightarrow Y$ and $Y \\rightarrow Z$, therefore non-key $Z$ depends on non-key $Y$).\n"
                "- **Example:** `StudentID -> DepartmentID -> DepartmentHead`. `DepartmentHead` must move to a separate `Departments` table.\n\n"
                "### Boyce-Codd Normal Form (BCNF)\n"
                "- **Rule:** A stricter version of 3NF where for every functional dependency $X \\rightarrow Y$, $X$ must be a super key.\n\n"
                "## 3. Summary & Comparison Table\n\n"
                "| Normal Form | Core Requirement | Major Anomaly Prevented |\n"
                "| :--- | :--- | :--- |\n"
                "| **1NF** | Atomic columns, unique records | Multi-valued cell query failures |\n"
                "| **2NF** | In 1NF + No partial dependencies | Redundant composite key updates |\n"
                "| **3NF** | In 2NF + No transitive dependencies | Update, Insertion, & Deletion anomalies |\n"
                "| **BCNF** | Every determinant is a candidate key | Overlapping candidate key anomalies |\n\n"
                "## 4. Key Takeaways\n"
                "- 3NF is the standard industry sweet spot for OLTP transactional databases.\n"
                "- Denormalization is often applied selectively in OLAP data warehouses for read performance.\n"
            )

        # 3. Cloud Computing (Requirement #15 example)
        elif "cloud" in text_lower:
            return (
                "# Architecture & Fundamentals of Cloud Computing\n\n"
                "## Executive Summary\n"
                "Cloud computing is the on-demand delivery of compute power, database storage, applications, and other IT resources via the internet with pay-as-you-go pricing.\n\n"
                "## Core Service Models (The Cloud Pyramid)\n"
                "1. **IaaS (Infrastructure as a Service):** Provides raw compute, storage, and networking (e.g. AWS EC2, GCP Compute Engine). You manage OS and runtime.\n"
                "2. **PaaS (Platform as a Service):** Provides managed runtimes and deployment pipelines (e.g. AWS Elastic Beanstalk, Heroku, Vercel). You only manage application code.\n"
                "3. **SaaS (Software as a Service):** Complete end-user software delivered over the web (e.g. Google Workspace, Salesforce, Slack).\n\n"
                "## Key Architectural Pillars\n"
                "- **Elastic Scalability:** Automated horizontal scaling (Auto Scaling Groups) adapting to traffic bursts.\n"
                "- **High Availability & Fault Tolerance:** Multi-Availability Zone (AZ) replication and automated failover.\n"
                "- **Security Shared Responsibility Model:** Cloud provider secures the infrastructure; customer secures data and access configurations.\n"
            )

        # 4. Machine Learning / General AI Prompt
        elif "machine learning" in text_lower or "ml" in text_lower:
            return (
                "# Intuitive Guide to Machine Learning\n\n"
                "## Core Concept & Three Paradigms\n"
                "Machine Learning (ML) is a branch of artificial intelligence where algorithms learn patterns from data rather than following explicitly hard-coded rules.\n\n"
                "### 1. Supervised Learning (Learning with a Teacher)\n"
                "- **Mechanism:** The model is trained on labeled input-output pairs $(X, Y)$.\n"
                "- **Example:** Email spam classification (Input: email text, Label: Spam/Not Spam).\n\n"
                "### 2. Unsupervised Learning (Discovering Hidden Patterns)\n"
                "- **Mechanism:** The model analyzes unlabeled data to uncover natural clusters or representations.\n"
                "- **Example:** Customer segmentation and anomaly fraud detection.\n\n"
                "### 3. Reinforcement Learning (Trial and Reward)\n"
                "- **Mechanism:** An agent interacts with an environment, learning an optimal policy through rewards and penalties.\n"
                "- **Example:** Game playing (AlphaGo) and robotics control.\n"
            )

        # 5. Generic Dynamic Structure Generator
        else:
            return (
                f"# Structured Technical Response\n\n"
                f"## 1. Context & Objective\n"
                f"Analysis completed for the request regarding **{prompt_text[:60]}...**\n\n"
                f"## 2. Detailed Technical Breakdown\n"
                f"- **Core Principle:** Designed for optimal performance, modular structure, and clear maintainability.\n"
                f"- **Key Architecture:** Adheres to industry best practices, enforcing strict type-safety and structured error handling.\n\n"
                f"## 3. Recommended Implementation Guidelines\n"
                f"1. Establish verified foundational boundaries and prerequisites.\n"
                f"2. Implement step-by-step modular components with unit test validation.\n"
                f"3. Continuously benchmark against latency, accuracy, and operational constraints.\n\n"
                f"## 4. Summary\n"
                f"This structured response addresses all key criteria with deterministic formatting and actionable clarity."
            )

    @staticmethod
    async def _call_openai(prompt: str, system_role: Optional[str], model: str) -> str:
        headers = {
            "Authorization": f"Bearer {settings.OPENAI_API_KEY}",
            "Content-Type": "application/json"
        }
        messages = []
        if system_role:
            messages.append({"role": "system", "content": system_role})
        messages.append({"role": "user", "content": prompt})

        async with httpx.AsyncClient(timeout=45.0) as client:
            resp = await client.post(
                "https://api.openai.com/v1/chat/completions",
                headers=headers,
                json={
                    "model": model or "gpt-4o-mini",
                    "messages": messages,
                    "temperature": settings.TEMPERATURE,
                    "max_tokens": settings.MAX_TOKENS
                }
            )
            resp.raise_for_status()
            data = resp.json()
            return data["choices"][0]["message"]["content"]

    @staticmethod
    async def _call_gemini(prompt: str, model: str) -> str:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model or 'gemini-1.5-flash'}:generateContent?key={settings.GEMINI_API_KEY}"
        async with httpx.AsyncClient(timeout=45.0) as client:
            resp = await client.post(
                url,
                headers={"Content-Type": "application/json"},
                json={
                    "contents": [{"parts": [{"text": prompt}]}]
                }
            )
            resp.raise_for_status()
            data = resp.json()
            return data["candidates"][0]["content"]["parts"][0]["text"]

    @staticmethod
    async def _call_anthropic(prompt: str, system_role: Optional[str], model: str) -> str:
        headers = {
            "x-api-key": settings.ANTHROPIC_API_KEY,
            "anthropic-version": "2023-06-01",
            "Content-Type": "application/json"
        }
        body = {
            "model": model or "claude-3-5-sonnet-20241022",
            "max_tokens": settings.MAX_TOKENS,
            "messages": [{"role": "user", "content": prompt}]
        }
        if system_role:
            body["system"] = system_role

        async with httpx.AsyncClient(timeout=45.0) as client:
            resp = await client.post("https://api.anthropic.com/v1/messages", headers=headers, json=body)
            resp.raise_for_status()
            data = resp.json()
            return data["content"][0]["text"]

    @staticmethod
    async def _call_groq(prompt: str, system_role: Optional[str], model: str) -> str:
        headers = {
            "Authorization": f"Bearer {settings.GROQ_API_KEY}",
            "Content-Type": "application/json"
        }
        messages = []
        if system_role:
            messages.append({"role": "system", "content": system_role})
        messages.append({"role": "user", "content": prompt})

        async with httpx.AsyncClient(timeout=45.0) as client:
            resp = await client.post(
                "https://api.groq.com/openai/v1/chat/completions",
                headers=headers,
                json={
                    "model": model or "llama-3.1-8b-instant",
                    "messages": messages,
                    "temperature": settings.TEMPERATURE
                }
            )
            resp.raise_for_status()
            data = resp.json()
            return data["choices"][0]["message"]["content"]

    @staticmethod
    async def _call_ollama(prompt: str, model: str) -> str:
        async with httpx.AsyncClient(timeout=60.0) as client:
            resp = await client.post(
                f"{settings.OLLAMA_BASE_URL}/api/generate",
                json={
                    "model": model or "llama3",
                    "prompt": prompt,
                    "stream": False
                }
            )
            resp.raise_for_status()
            data = resp.json()
            return data["response"]
