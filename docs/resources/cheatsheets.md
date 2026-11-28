# Cheat Sheets

=== "scikit-learn"

    ```python
    from sklearn.model_selection import train_test_split
    from sklearn.compose import ColumnTransformer
    from sklearn.preprocessing import StandardScaler, OneHotEncoder
    from sklearn.pipeline import Pipeline
    from sklearn.ensemble import RandomForestClassifier
    from sklearn.metrics import classification_report, roc_auc_score

    X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)
    prep = ColumnTransformer([("num", StandardScaler(), num_cols),
                              ("cat", OneHotEncoder(handle_unknown="ignore"), cat_cols)])
    model = Pipeline([("prep", prep), ("clf", RandomForestClassifier(class_weight="balanced"))])
    model.fit(X_tr, y_tr)
    print(classification_report(y_te, model.predict(X_te)))
    print(roc_auc_score(y_te, model.predict_proba(X_te)[:, 1]))
    ```

=== "Keras"

    ```python
    from tensorflow import keras
    model = keras.Sequential([
        keras.Input(shape=(n_features,)),
        keras.layers.Dense(32, activation="relu"),
        keras.layers.Dropout(0.2),
        keras.layers.Dense(1, activation="sigmoid"),      # softmax(n) for multi-class
    ])
    model.compile("adam", "binary_crossentropy", metrics=["accuracy"])
    model.fit(X, y, validation_split=0.2, epochs=30, batch_size=64,
              callbacks=[keras.callbacks.EarlyStopping(patience=5, restore_best_weights=True)])
    # CNN block:  keras.layers.Conv2D(32, 3, activation="relu"), keras.layers.MaxPooling2D()
    # LSTM block: keras.layers.Embedding(10000, 64), keras.layers.LSTM(64)
    ```

=== "Hugging Face"

    ```python
    from transformers import pipeline, AutoTokenizer, AutoModelForSequenceClassification
    clf = pipeline("sentiment-analysis")
    zs  = pipeline("zero-shot-classification", model="facebook/bart-large-mnli")
    chat = pipeline("text-generation", model="Qwen/Qwen2.5-1.5B-Instruct", device_map="auto")
    chat([{"role": "user", "content": "Hi!"}], max_new_tokens=100)[0]["generated_text"][-1]["content"]

    from sentence_transformers import SentenceTransformer, util
    m = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
    util.cos_sim(m.encode(["a", "b"]), m.encode(["c"]))
    ```

=== "LangChain"

    ```python
    from langchain_groq import ChatGroq
    from langchain_core.prompts import ChatPromptTemplate
    from langchain_core.output_parsers import StrOutputParser
    from langchain_core.runnables import RunnablePassthrough

    llm = ChatGroq(model="llama-3.3-70b-versatile", temperature=0)
    prompt = ChatPromptTemplate.from_messages([("system", "Context:\n{context}"), ("human", "{question}")])
    rag = {"context": retriever, "question": RunnablePassthrough()} | prompt | llm | StrOutputParser()

    structured = llm.with_structured_output(MyPydanticModel)     # typed output
    llm_tools = llm.bind_tools([my_tool])                        # tool calling
    ```

=== "LangGraph"

    ```python
    from typing import TypedDict
    from langgraph.graph import StateGraph, START, END
    from langgraph.checkpoint.memory import MemorySaver
    from langgraph.types import interrupt, Command

    class S(TypedDict): question: str; answer: str
    g = StateGraph(S)
    g.add_node("step", lambda s: {"answer": "..."})
    g.add_edge(START, "step"); g.add_edge("step", END)
    # g.add_conditional_edges("router", lambda s: s["route"], {"a": "node_a", "b": "node_b"})
    app = g.compile(checkpointer=MemorySaver())
    cfg = {"configurable": {"thread_id": "1"}}
    app.invoke({"question": "hi"}, cfg)
    # inside a node: decision = interrupt({...});   resume: app.invoke(Command(resume="yes"), cfg)

    from langgraph.prebuilt import create_react_agent
    agent = create_react_agent(llm, tools)
    ```

=== "CrewAI"

    ```python
    from crewai import Agent, Task, Crew, Process, LLM
    from crewai.tools import tool

    llm = LLM(model="groq/llama-3.3-70b-versatile")

    @tool("Search")
    def search(q: str) -> str:
        """Describe clearly what this tool does."""
        ...

    a = Agent(role="Researcher", goal="... {topic}", backstory="...", tools=[search], llm=llm)
    t1 = Task(description="Research {topic}", expected_output="bullets with sources", agent=a)
    t2 = Task(description="...", expected_output="...", agent=b, context=[t1], output_file="out.md")
    crew = Crew(agents=[a, b], tasks=[t1, t2], process=Process.sequential, max_rpm=20)
    result = crew.kickoff(inputs={"topic": "..."}); print(result.raw)
    ```

=== "AutoGen"

    ```python
    from autogen_agentchat.agents import AssistantAgent
    from autogen_agentchat.teams import RoundRobinGroupChat
    from autogen_agentchat.conditions import TextMentionTermination, MaxMessageTermination
    from autogen_agentchat.ui import Console
    from autogen_ext.models.openai import OpenAIChatCompletionClient

    client = OpenAIChatCompletionClient(
        model="llama-3.3-70b-versatile", base_url="https://api.groq.com/openai/v1", api_key=KEY,
        model_info={"vision": False, "function_calling": True, "json_output": False,
                    "family": "unknown", "structured_output": False})
    w = AssistantAgent("writer", model_client=client, system_message="...")
    c = AssistantAgent("critic", model_client=client, system_message="... say APPROVE when done")
    team = RoundRobinGroupChat([w, c], termination_condition=TextMentionTermination("APPROVE") | MaxMessageTermination(8))
    await Console(team.run_stream(task="..."))
    ```

=== "Groq free tier"

    ```python
    # Key: console.groq.com → API Keys → save as Colab secret GROQ_API_KEY
    MODEL = "llama-3.3-70b-versatile"   # best quality
    FAST  = "llama-3.1-8b-instant"      # higher rate limits, use for drafts and light agents
    # Rate limits apply per key, per minute and per day. If you hit a 429 error:
    #   wait 60s · use FAST · reduce retrieved chunks (k) · set CrewAI max_rpm
    # Current models & limits: https://console.groq.com/docs/models
    ```
