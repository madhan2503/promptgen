import pytest
from httpx import AsyncClient, ASGITransport
from app.main import app

@pytest.mark.anyio
async def test_health_endpoint():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.get("/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"
        assert "app" in data

@pytest.mark.anyio
async def test_pipeline_analyze_and_execute():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        # Step 1: Analyze
        analyze_payload = {
            "input_text": "Write a Python function to calculate Fibonacci series recursively"
        }
        res_analyze = await ac.post("/api/pipeline/analyze", json=analyze_payload)
        assert res_analyze.status_code == 200
        gen_data = res_analyze.json()
        assert gen_data["intent"] == "Coding"
        assert "### [ROLE]" in gen_data["engineered_prompt"]
        
        # Step 2: Execute
        exec_payload = {
            "original_prompt": gen_data["original_prompt"],
            "intent": gen_data["intent"],
            "selected_strategy": gen_data["selected_strategy"],
            "engineered_prompt": gen_data["engineered_prompt"],
            "context": gen_data["context"],
            "version_number": 1
        }
        res_exec = await ac.post("/api/pipeline/execute", json=exec_payload)
        assert res_exec.status_code == 200
        exec_data = res_exec.json()
        assert exec_data["prompt_id"] is not None
        assert exec_data["evaluation"]["overall_score"] > 0
        assert len(exec_data["response_text"]) > 0

        # Step 3: Optimize
        opt_payload = {
            "prompt_id": exec_data["prompt_id"],
            "original_prompt": gen_data["original_prompt"],
            "current_prompt": exec_data["engineered_prompt"],
            "current_response": exec_data["response_text"],
            "evaluation": exec_data["evaluation"],
            "current_version": 1
        }
        res_opt = await ac.post("/api/pipeline/optimize", json=opt_payload)
        assert res_opt.status_code == 200
        opt_data = res_opt.json()
        assert opt_data["new_version_number"] == 2
        assert len(opt_data["improved_prompt"]) > 0

@pytest.mark.anyio
async def test_compare_endpoint():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        payload = {
            "prompt_a": "Write a sorting algorithm in Python",
            "prompt_b": "Act as an expert computer science instructor. Write a complete, production-ready Quicksort implementation in Python with type annotations and time complexity analysis."
        }
        res = await ac.post("/api/compare", json=payload)
        assert res.status_code == 200
        data = res.json()
        assert data["winner"] in ["Prompt A", "Prompt B", "Tie"]
        assert len(data["metric_comparison"]) >= 6

@pytest.mark.anyio
async def test_health_check_endpoint():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        payload = {"prompt_text": "Tell me about data science"}
        res = await ac.post("/api/health-check", json=payload)
        assert res.status_code == 200
        data = res.json()
        assert "health_score" in data
        assert isinstance(data["missing_elements"], list)

@pytest.mark.anyio
async def test_experiments_endpoint():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        payload = {
            "topic": "Explain Kubernetes Architecture",
            "strategies": ["Role-Based (Persona Prompting)", "Few-Shot Example Prompting", "Chain-of-Thought (CoT)"]
        }
        res = await ac.post("/api/experiments/run", json=payload)
        assert res.status_code == 200
        data = res.json()
        assert len(data["benchmarks"]) == 3
        assert "best_performing_strategy" in data

@pytest.mark.anyio
async def test_analytics_and_settings():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        res_an = await ac.get("/api/analytics/dashboard")
        assert res_an.status_code == 200
        an_data = res_an.json()
        assert "total_prompts" in an_data

        res_set = await ac.get("/api/settings")
        assert res_set.status_code == 200
        set_data = res_set.json()
        assert "active_provider" in set_data
