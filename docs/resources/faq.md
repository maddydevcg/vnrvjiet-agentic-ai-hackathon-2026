# FAQ & Troubleshooting

## Logistics

??? question "Who can participate?"
    M.Tech and MCA students (AI / CS / IT / allied domains) registered for the bootcamp.

??? question "Do I need a laptop?"
    A laptop helps, but every lab runs in **Google Colab** in the browser. Lab systems work too. You need a Google account.

??? question "Will I get a certificate?"
    Yes. Every student gets a **participation certificate**, and winning hackathon teams get **special recognition**.

??? question "Can I access the material after the bootcamp?"
    Yes. This site and all notebooks stay online. Fork the repo to keep your own copy.

??? question "Who do I contact?"
    Talk to a mentor on the floor, or contact labs@codegnan.com · +91 81212 89993.

## Colab

??? bug "GPU not available / usage limits"
    Free GPU quota is shared. Wait a few hours or use another Google account. Days 1, 4 and 5 run fine on CPU. For Days 2 and 3, reduce the dataset sizes as noted in each lab.

??? bug "My session disconnected and I lost variables"
    Colab resets after idle time. Use **Runtime → Run before** to re-run all the cells above the current one. Save models to Google Drive (`from google.colab import drive; drive.mount('/content/drive')`).

??? bug "`ModuleNotFoundError` after pip install"
    Use **Runtime → Restart session**, then re-run the cells. This is common after installing CrewAI or upgrading transformers.

??? bug "CUDA out of memory"
    Restart the runtime, lower the batch size or `max_length`, and don't keep two large models loaded. Free memory with `del model; import torch; torch.cuda.empty_cache()`.

## Groq API (free tier)

??? bug "429 Rate limit exceeded"
    The free tier limits tokens and requests **per minute and per day, for each key**. Fixes:

    - Wait 60 seconds and retry.
    - Switch to `llama-3.1-8b-instant`, which has higher limits.
    - Retrieve fewer chunks (`k=3`).
    - Set `max_rpm=10` on your CrewAI crew.
    - Don't loop agents unboundedly: use `max_iter` or `MaxMessageTermination`.

??? bug "401 Invalid API key"
    Re-copy the key, check for trailing spaces, and make sure the Colab secret has **Notebook access** turned on.

??? bug "model_decommissioned / model not found"
    Groq retires models from time to time. Pick a current one from [console.groq.com/docs/models](https://console.groq.com/docs/models) and update `MODEL`.

## Libraries

??? bug "`create_react_agent` deprecation warning"
    It's a warning, not an error, so the code still runs. Newer LangChain versions also offer `langchain.agents.create_agent` with similar usage.

??? bug "DuckDuckGo search `RatelimitException`"
    Many students share the campus IP address. Wait 30–60 seconds, reduce `max_results`, or cache results while developing.

??? bug "TrainingArguments got an unexpected keyword"
    Older transformers versions use `evaluation_strategy` instead of `eval_strategy`.

??? bug "Gradio share link not working"
    Re-run the cell. Some campus networks block `gradio.live`, so try a mobile hotspot, or use Colab's inline output with `share=False`.

## Security

??? warning "I accidentally pushed my API key to GitHub"
    **Revoke the key immediately** in the Groq or Hugging Face console and create a new one. Removing the commit is not enough, because bots scrape GitHub for keys within minutes.
